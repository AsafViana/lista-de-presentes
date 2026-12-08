import { isComodo, type Comodo } from "./comodos";

export type ParsedGift = {
  nome: string;
  comodo: Comodo;
  preco: number | null;
  descricao: string | null;
  link_loja: string | null;
  imagem_url: string | null;
  dado: boolean;
};

/** Aceita "1.299,90", "1299,90", "1299.90", "R$ 50". Retorna null se vazio, NaN se inválido. */
export function parsePreco(raw: string): number | null {
  let s = raw.replace(/R\$/gi, "").replace(/\s/g, "");
  if (!s) return null;
  if (s.includes(",")) {
    if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(s)) return NaN;
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, "");
  } else if (!/^\d+(\.\d{1,2})?$/.test(s)) {
    return NaN;
  }
  const n = Number(s);
  return Number.isFinite(n) && n < 100_000_000 ? n : NaN;
}

const isHttp = (s: string) => /^https?:\/\//.test(s);

export function parseGiftForm(
  fd: FormData,
): { ok: true; data: ParsedGift } | { ok: false; error: string } {
  const str = (k: string) => String(fd.get(k) ?? "").trim();
  const nome = str("nome");
  const comodo = str("comodo");
  if (!nome) return { ok: false, error: "Informe o nome do presente." };
  if (!isComodo(comodo)) return { ok: false, error: "Escolha um cômodo." };

  const preco = parsePreco(str("preco"));
  if (Number.isNaN(preco)) return { ok: false, error: "Preço inválido." };

  const link = str("link_loja");
  if (link && !isHttp(link))
    return { ok: false, error: "O link da loja deve começar com http:// ou https://." };
  const img = str("imagem_url");
  if (img && !isHttp(img))
    return { ok: false, error: "A URL da imagem deve começar com http:// ou https://." };

  return {
    ok: true,
    data: {
      nome,
      comodo,
      preco,
      descricao: str("descricao") || null,
      link_loja: link || null,
      imagem_url: img || null,
      dado: fd.get("dado") === "on",
    },
  };
}
