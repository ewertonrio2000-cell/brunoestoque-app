"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"
import { requireRole } from "@/lib/auth"
import { ok, fail, failFromZod, type ActionResult } from "@/lib/action-result"
import {
  decomposePrice,
  productSchema,
  productUpdateSchema,
  stockAdjustmentSchema,
} from "@/lib/schemas/product"

function readForm(formData: FormData) {
  const source = formData.get("source") as "own" | "partner"
  const base = {
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    category: formData.get("category") ?? "",
    cost: formData.get("cost") || 0,
    sale_price: formData.get("sale_price") || 0,
    initial_stock: formData.get("initial_stock") || 0,
    active:
      formData.get("active") === "on" || formData.get("active") === "true",
  }
  if (source === "partner") {
    return {
      ...base,
      source: "partner" as const,
      partner_id: formData.get("partner_id") as string,
      my_percentage: formData.get("my_percentage") || 0,
    }
  }
  return {
    ...base,
    source: "own" as const,
    partner_id: null,
  }
}

/** Gera SKU automático curto (8 chars) usado internamente. */
function generateSku(prefix: string) {
  const stamp = Date.now().toString(36).toUpperCase().slice(-4)
  const rand = Math.random().toString(36).toUpperCase().slice(2, 6)
  return `${prefix}-${stamp}${rand}`
}

export async function createProductAction(
  _prev: unknown,
  formData: FormData,
): Promise<ActionResult<null>> {
  await requireRole(["owner", "staff"])

  const parsed = productSchema.safeParse(readForm(formData))
  if (!parsed.success) return failFromZod(parsed.error)

  const { cost, partner_profit, my_profit } = decomposePrice({
    source: parsed.data.source,
    cost: parsed.data.cost,
    sale_price: parsed.data.sale_price,
    my_percentage:
      parsed.data.source === "partner" ? parsed.data.my_percentage : undefined,
  })

  const supabase = await createClient()
  const sku = generateSku(parsed.data.source === "own" ? "PROP" : "PART")

  const { data: created, error } = await supabase
    .from("products")
    .insert({
      sku,
      name: parsed.data.name,
      description: parsed.data.description || null,
      category: parsed.data.category || null,
      source: parsed.data.source,
      partner_id:
        parsed.data.source === "partner" ? parsed.data.partner_id : null,
      cost,
      partner_profit,
      my_profit,
      min_stock: 0,
      active: parsed.data.active,
    })
    .select("id")
    .single()

  if (error) {
    if (error.code === "23505") return fail("Conflito de SKU. Tente novamente.")
    return fail(error.message)
  }

  // Estoque inicial
  if (parsed.data.initial_stock > 0) {
    const { error: stockErr } = await supabase.rpc("adjust_stock", {
      p_product_id: created.id,
      p_delta: parsed.data.initial_stock,
      p_type: "entrada",
      p_reason: "Estoque inicial",
    })
    if (stockErr) {
      // Produto foi criado; só logamos o erro do estoque.
      console.error("[createProduct] falha ao definir estoque inicial:", stockErr)
    }
  }

  revalidatePath("/produtos")
  revalidatePath("/estoque/proprio")
  revalidatePath("/estoque/parceiros")
  return ok(null, "Produto criado")
}

export async function updateProductAction(
  _prev: unknown,
  formData: FormData,
): Promise<ActionResult<null>> {
  await requireRole(["owner", "staff"])

  const parsed = productUpdateSchema.safeParse({
    id: formData.get("id"),
    ...readForm(formData),
  })
  if (!parsed.success) return failFromZod(parsed.error)

  const { cost, partner_profit, my_profit } = decomposePrice({
    source: parsed.data.source,
    cost: parsed.data.cost,
    sale_price: parsed.data.sale_price,
    my_percentage:
      parsed.data.source === "partner" ? parsed.data.my_percentage : undefined,
  })

  const supabase = await createClient()
  const { error } = await supabase
    .from("products")
    .update({
      name: parsed.data.name,
      description: parsed.data.description || null,
      category: parsed.data.category || null,
      source: parsed.data.source,
      partner_id:
        parsed.data.source === "partner" ? parsed.data.partner_id : null,
      cost,
      partner_profit,
      my_profit,
      active: parsed.data.active,
    })
    .eq("id", parsed.data.id)

  if (error) {
    if (error.code === "23505") return fail("Conflito ao salvar.")
    return fail(error.message)
  }

  // Ajusta estoque se mudou
  const { data: currentInv } = await supabase
    .from("inventory")
    .select("quantity")
    .eq("product_id", parsed.data.id)
    .single()

  const currentQty = currentInv?.quantity ?? 0
  const targetQty = parsed.data.initial_stock
  const delta = targetQty - currentQty

  if (delta !== 0) {
    const { error: stockErr } = await supabase.rpc("adjust_stock", {
      p_product_id: parsed.data.id,
      p_delta: delta,
      p_type: "ajuste",
      p_reason: `Ajuste via edição (de ${currentQty} para ${targetQty})`,
    })
    if (stockErr) {
      return fail(`Produto salvo, mas falha ao ajustar estoque: ${stockErr.message}`)
    }
  }

  revalidatePath("/produtos")
  revalidatePath(`/produtos/${parsed.data.id}`)
  revalidatePath("/estoque/proprio")
  revalidatePath("/estoque/parceiros")
  return ok(null, "Produto atualizado")
}

export async function deleteProductAction(
  productId: string,
): Promise<ActionResult<null>> {
  await requireRole(["owner"])

  const supabase = await createClient()
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId)
  if (error) {
    if (error.code === "23503") {
      return fail(
        "Produto possui vendas vinculadas. Desative em vez de excluir.",
      )
    }
    return fail(error.message)
  }

  revalidatePath("/produtos")
  return ok(null, "Produto excluído")
}

/**
 * Define a quantidade atual em estoque de um produto.
 * Calcula o delta versus o estado atual e chama adjust_stock.
 * Usado pelo inline editing das tabelas de estoque.
 */
export async function setStockAction(
  productId: string,
  newQuantity: number,
): Promise<ActionResult<{ quantity: number }>> {
  await requireRole(["owner", "staff"])

  const target = Math.max(0, Math.floor(Number(newQuantity)))
  if (!Number.isFinite(target)) return fail("Quantidade inválida")

  const supabase = await createClient()
  const { data: inv, error: invErr } = await supabase
    .from("inventory")
    .select("quantity")
    .eq("product_id", productId)
    .single()

  if (invErr) return fail(invErr.message)

  const current = inv?.quantity ?? 0
  const delta = target - current
  if (delta === 0) return ok({ quantity: current })

  const { error } = await supabase.rpc("adjust_stock", {
    p_product_id: productId,
    p_delta: delta,
    p_type: delta > 0 ? "entrada" : "ajuste",
    p_reason: `Ajuste rápido na tabela (de ${current} para ${target})`,
  })

  if (error) return fail(error.message)

  revalidatePath("/estoque/proprio")
  revalidatePath("/estoque/parceiros", "layout")
  revalidatePath("/produtos")
  revalidatePath("/dashboard")
  return ok({ quantity: target }, "Estoque atualizado")
}

/**
 * Duplica um produto preservando metadados (name, category, partner, group_id)
 * mas exigindo novo custo, novo valor final e novo estoque inicial.
 * Útil para registrar novo lote do mesmo produto com preços diferentes.
 */
export async function duplicateProductAction(input: {
  source_product_id: string
  cost: number
  sale_price: number
  my_percentage?: number
  initial_stock: number
}): Promise<ActionResult<{ id: string }>> {
  await requireRole(["owner", "staff"])

  const supabase = await createClient()
  const { data: src, error: srcErr } = await supabase
    .from("products")
    .select("*")
    .eq("id", input.source_product_id)
    .single()

  if (srcErr || !src) return fail("Produto original não encontrado")

  if (input.sale_price < input.cost) {
    return fail("Valor final não pode ser menor que o custo")
  }

  const { cost, partner_profit, my_profit } = decomposePrice({
    source: src.source,
    cost: input.cost,
    sale_price: input.sale_price,
    my_percentage: input.my_percentage,
  })

  const stamp = Date.now().toString(36).toUpperCase().slice(-4)
  const rand = Math.random().toString(36).toUpperCase().slice(2, 6)
  const newSku = `${src.source === "own" ? "PROP" : "PART"}-${stamp}${rand}`

  const { data: created, error } = await supabase
    .from("products")
    .insert({
      sku: newSku,
      name: src.name,
      description: src.description,
      category: src.category,
      source: src.source,
      partner_id: src.partner_id,
      group_id: src.group_id,
      cost,
      partner_profit,
      my_profit,
      min_stock: 0,
      active: true,
    })
    .select("id")
    .single()

  if (error) {
    if (error.code === "23505") return fail("Conflito de SKU. Tente novamente.")
    return fail(error.message)
  }

  if (input.initial_stock > 0) {
    const { error: stockErr } = await supabase.rpc("adjust_stock", {
      p_product_id: created.id,
      p_delta: Math.floor(input.initial_stock),
      p_type: "entrada",
      p_reason: "Novo lote (duplicação)",
    })
    if (stockErr) {
      console.error("[duplicateProduct] estoque inicial:", stockErr)
    }
  }

  revalidatePath("/produtos")
  revalidatePath("/estoque/proprio")
  revalidatePath("/estoque/parceiros", "layout")

  return ok({ id: created.id }, "Lote criado com sucesso")
}

export async function adjustStockAction(
  _prev: unknown,
  formData: FormData,
): Promise<ActionResult<null>> {
  await requireRole(["owner", "staff"])

  const parsed = stockAdjustmentSchema.safeParse({
    product_id: formData.get("product_id"),
    delta: formData.get("delta"),
    type: formData.get("type"),
    reason: formData.get("reason"),
  })
  if (!parsed.success) return failFromZod(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase.rpc("adjust_stock", {
    p_product_id: parsed.data.product_id,
    p_delta: parsed.data.delta,
    p_type: parsed.data.type,
    p_reason: parsed.data.reason,
  })

  if (error) return fail(error.message)

  revalidatePath("/estoque/proprio")
  revalidatePath("/estoque/parceiros")
  revalidatePath("/produtos")
  return ok(null, "Estoque atualizado")
}
