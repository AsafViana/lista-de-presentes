import type { Comodo } from "./comodos";

/** Remove marcadores de lista ("- ", "* ", "1. ", "•") e linhas vazias. */
export function parseLista(texto: string): string[] {
  const vistos = new Set<string>();
  const out: string[] = [];
  for (const linha of texto.split(/\r?\n/)) {
    const nome = linha
      .replace(/^\s*(?:[-*•–]|\d+[.)])\s*/, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!nome) continue;
    const chave = normalizar(nome);
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    out.push(nome.charAt(0).toUpperCase() + nome.slice(1));
  }
  return out;
}

export function normalizar(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// Ordem importa: regras mais específicas primeiro.
const REGRAS: [RegExp, Comodo][] = [
  [/banheiro|box|toalha|escova de dente|sabonete|shampoo|espelho/, "Banheiro"],
  [/varal|balde|vassoura|rodo|pano(s)? de chao|ferro de passar|cesto de roupa|prendedor/, "Lavanderia"],
  [/blackout|lencol|lencois|edredom|travesseiro|abajur|colcha|cobertor/, "Quarto"],
  [/cozinha|prato|talher|faca|copo|tabua|pote|escorredor|panela|xicara|caneca|liquidificador|air ?fryer|forma|assadeira/, "Cozinha"],
  [/mesa de escritorio|cadeira de escritorio|luminaria de mesa|organizador de mesa|impressora|monitor/, "Escritório"],
  [/tapete|cortina|persiana|almofada|puf|sofa|banco|ventilador|aquecedor|cadeira|prateleira|quadro|manta/, "Sala"],
];

export function adivinharComodo(nome: string): Comodo | null {
  const n = normalizar(nome);
  for (const [re, c] of REGRAS) if (re.test(n)) return c;
  return null;
}
