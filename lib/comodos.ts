export const COMODOS = [
  "Cozinha",
  "Sala",
  "Quarto",
  "Banheiro",
  "Lavanderia",
  "Escritório",
] as const;

export type Comodo = (typeof COMODOS)[number];

export function isComodo(v: unknown): v is Comodo {
  return typeof v === "string" && (COMODOS as readonly string[]).includes(v);
}
