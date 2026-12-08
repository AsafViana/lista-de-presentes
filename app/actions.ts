"use server";

import { revalidatePath } from "next/cache";
import {
  checkPassword,
  createSession,
  destroySession,
  hasSession,
} from "@/lib/auth";
import { isComodo } from "@/lib/comodos";
import {
  createGift,
  createGifts,
  deleteGift,
  toggleGiftStatus,
  updateGift,
} from "@/lib/gifts";
import { parseGiftForm } from "@/lib/parse";

export type Result = { ok: boolean; error?: string };

function refresh() {
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function login(
  _prev: Result | null,
  fd: FormData,
): Promise<Result> {
  const senha = String(fd.get("senha") ?? "");
  if (!checkPassword(senha)) return { ok: false, error: "Senha incorreta" };
  await createSession();
  revalidatePath("/admin");
  return { ok: true };
}

export async function logout() {
  await destroySession();
  revalidatePath("/admin");
}

export async function saveGift(fd: FormData): Promise<Result> {
  if (!(await hasSession())) return { ok: false, error: "Sessão inválida." };
  const parsed = parseGiftForm(fd);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  const { dado, ...g } = parsed.data;
  const id = Number(fd.get("id"));
  try {
    if (Number.isInteger(id) && id > 0) {
      await updateGift(id, { ...g, status: dado ? "dado" : "disponivel" });
    } else {
      await createGift(g);
    }
  } catch {
    return { ok: false, error: "Não foi possível salvar. Tente novamente." };
  }
  refresh();
  return { ok: true };
}

export async function toggleGift(id: number): Promise<Result> {
  if (!(await hasSession())) return { ok: false, error: "Sessão inválida." };
  if (!Number.isInteger(id)) return { ok: false, error: "Id inválido." };
  try {
    await toggleGiftStatus(id);
  } catch {
    return { ok: false, error: "Não foi possível atualizar." };
  }
  refresh();
  return { ok: true };
}

export async function removeGift(id: number): Promise<Result> {
  if (!(await hasSession())) return { ok: false, error: "Sessão inválida." };
  if (!Number.isInteger(id)) return { ok: false, error: "Id inválido." };
  try {
    await deleteGift(id);
  } catch {
    return { ok: false, error: "Não foi possível excluir." };
  }
  refresh();
  return { ok: true };
}

export async function importGifts(
  items: { nome: string; comodo: string }[],
): Promise<Result & { count?: number }> {
  if (!(await hasSession())) return { ok: false, error: "Sessão inválida." };
  if (!Array.isArray(items) || items.length === 0)
    return { ok: false, error: "Nenhum presente para importar." };
  if (items.length > 200)
    return { ok: false, error: "Importe no máximo 200 presentes por vez." };
  const limpos = [];
  for (const i of items) {
    const nome = String(i?.nome ?? "").trim().slice(0, 200);
    const comodo = i?.comodo;
    if (!nome) return { ok: false, error: "Há um presente sem nome." };
    if (!isComodo(comodo))
      return { ok: false, error: `Escolha o cômodo de "${nome}".` };
    limpos.push({ nome, comodo });
  }
  try {
    await createGifts(limpos);
  } catch {
    return { ok: false, error: "Não foi possível importar. Tente novamente." };
  }
  refresh();
  return { ok: true, count: limpos.length };
}
