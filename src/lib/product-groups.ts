/**
 * Helpers para agrupar variações (lotes) de um mesmo produto.
 * Grupo = produtos que compartilham group_id (criado quando duplica).
 */

export interface ProductLot {
  id: string
  name: string
  group_id: string
  cost: number
  sale_price: number
  partner_profit: number
  my_profit: number
  quantity: number
  active: boolean
}

export interface ProductGroup<T extends ProductLot = ProductLot> {
  group_id: string
  name: string
  lots: T[]
  totalQty: number
  /** Média ponderada por quantidade. Se total = 0, média aritmética. */
  avgCost: number
  avgSalePrice: number
  avgMyProfit: number
  avgPartnerProfit: number
  hasMultipleLots: boolean
}

/**
 * Agrupa lots por group_id e calcula médias ponderadas pela quantidade.
 * Lotes inativos são incluídos no agrupamento mas com peso 0 na média.
 */
export function groupProducts<T extends ProductLot>(
  lots: T[],
): ProductGroup<T>[] {
  const map = new Map<string, T[]>()
  for (const lot of lots) {
    const list = map.get(lot.group_id) ?? []
    list.push(lot)
    map.set(lot.group_id, list)
  }

  return Array.from(map.values()).map((groupLots) => {
    const totalQty = groupLots.reduce((s, l) => s + l.quantity, 0)
    const calc = (key: "cost" | "sale_price" | "partner_profit" | "my_profit") => {
      if (totalQty === 0) {
        // Média aritmética dos lotes (qualquer lote com qty=0 ainda conta)
        const n = groupLots.length || 1
        return groupLots.reduce((s, l) => s + Number(l[key]), 0) / n
      }
      // Média ponderada pela quantidade em estoque
      const weighted = groupLots.reduce(
        (s, l) => s + Number(l[key]) * l.quantity,
        0,
      )
      return weighted / totalQty
    }

    return {
      group_id: groupLots[0].group_id,
      name: groupLots[0].name,
      lots: groupLots,
      totalQty,
      avgCost: calc("cost"),
      avgSalePrice: calc("sale_price"),
      avgPartnerProfit: calc("partner_profit"),
      avgMyProfit: calc("my_profit"),
      hasMultipleLots: groupLots.length > 1,
    }
  })
}
