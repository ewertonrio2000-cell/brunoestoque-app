/**
 * Tipo padrão para retorno de Server Actions.
 * Permite que o cliente decida exibir toast de sucesso ou erro.
 */
export type ActionResult<T = unknown> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> }

export function ok<T>(data: T, message?: string): ActionResult<T> {
  return { success: true, data, message }
}

export function fail(
  error: string,
  fieldErrors?: Record<string, string[]>,
): ActionResult<never> {
  return { success: false, error, fieldErrors }
}

export function failFromZod(err: {
  flatten: () => { fieldErrors: Record<string, string[] | undefined> }
}): ActionResult<never> {
  const flat = err.flatten().fieldErrors
  const fieldErrors: Record<string, string[]> = {}
  for (const [k, v] of Object.entries(flat)) {
    if (v && v.length > 0) fieldErrors[k] = v
  }
  const firstError = Object.values(fieldErrors)[0]?.[0]
  return {
    success: false,
    error: firstError ?? "Dados inválidos",
    fieldErrors,
  }
}
