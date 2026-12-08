import { Pool } from "pg";
import { connection } from "next/server";
import { COMODOS, type Comodo } from "./comodos";

export type Status = "disponivel" | "dado";

export type Gift = {
  id: number;
  nome: string;
  comodo: Comodo;
  preco: number | null;
  descricao: string | null;
  link_loja: string | null;
  imagem_url: string | null;
  status: Status;
};

export type GiftInput = Omit<Gift, "id" | "status"> & { status?: Status };

const globalForPool = globalThis as unknown as {
  pgPool?: Pool;
  pgPoolUrl?: string;
};

function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL não definida");
  if (globalForPool.pgPool && globalForPool.pgPoolUrl !== url) {
    void globalForPool.pgPool.end();
    globalForPool.pgPool = undefined;
  }
  globalForPool.pgPoolUrl = url;
  globalForPool.pgPool ??= new Pool({
    connectionString: url,
    max: 3,
    ssl: { rejectUnauthorized: false },
  });
  return globalForPool.pgPool;
}

type Row = Omit<Gift, "preco"> & { preco: string | null };

const toGift = (r: Row): Gift => ({
  ...r,
  preco: r.preco === null ? null : Number(r.preco),
});

const COLS =
  "id, nome, comodo, preco, descricao, link_loja, imagem_url, status";

/** Lista todos os presentes, sempre direto do banco (sem cache). */
export async function listGifts(): Promise<Gift[]> {
  await connection();
  const { rows } = await sql().query<Row>(
    `SELECT ${COLS} FROM gifts ORDER BY nome`,
  );
  return rows.map(toGift);
}

export async function createGift(g: GiftInput) {
  await sql().query(
    `INSERT INTO gifts (nome, comodo, preco, descricao, link_loja, imagem_url, status)
     VALUES ($1, $2, $3, $4, $5, $6, 'disponivel')`,
    [g.nome, g.comodo, g.preco, g.descricao, g.link_loja, g.imagem_url],
  );
}

export async function updateGift(id: number, g: GiftInput) {
  await sql().query(
    `UPDATE gifts SET nome=$1, comodo=$2, preco=$3, descricao=$4,
       link_loja=$5, imagem_url=$6, status=$7 WHERE id=$8`,
    [
      g.nome,
      g.comodo,
      g.preco,
      g.descricao,
      g.link_loja,
      g.imagem_url,
      g.status ?? "disponivel",
      id,
    ],
  );
}

export async function toggleGiftStatus(id: number) {
  await sql().query(
    `UPDATE gifts SET status = CASE WHEN status = 'dado' THEN 'disponivel' ELSE 'dado' END
     WHERE id = $1`,
    [id],
  );
}

export async function deleteGift(id: number) {
  await sql().query(`DELETE FROM gifts WHERE id = $1`, [id]);
}

/** Disponíveis primeiro, depois dados; cada bloco por nome. */
export function sortGifts(gifts: Gift[]): Gift[] {
  return [...gifts].sort((a, b) => {
    if (a.status !== b.status) return a.status === "disponivel" ? -1 : 1;
    return a.nome.localeCompare(b.nome, "pt-BR");
  });
}

export type Group = { comodo: Comodo; gifts: Gift[] };

/** Agrupa na ordem fixa dos cômodos, omitindo grupos vazios. */
export function groupByComodo(gifts: Gift[]): Group[] {
  return COMODOS.map((comodo) => ({
    comodo,
    gifts: sortGifts(gifts.filter((g) => g.comodo === comodo)),
  })).filter((g) => g.gifts.length > 0);
}

/** Insere vários presentes (status disponivel) numa só consulta parametrizada. */
export async function createGifts(items: { nome: string; comodo: Comodo }[]) {
  if (items.length === 0) return;
  await sql().query(
    `INSERT INTO gifts (nome, comodo, status)
     SELECT n, c, 'disponivel' FROM unnest($1::text[], $2::text[]) AS t(n, c)`,
    [items.map((i) => i.nome), items.map((i) => i.comodo)],
  );
}
