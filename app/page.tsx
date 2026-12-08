import { Suspense } from "react";
import GiftBrowser from "@/components/GiftBrowser";
import { groupByComodo, listGifts } from "@/lib/gifts";

async function Lista() {
  const gifts = await listGifts(); // chama connection(): sempre dinâmico
  const mensagem = process.env.MENSAGEM_BOAS_VINDAS?.replace(/\\n/g, "\n");
  const whatsapp = process.env.WHATSAPP_NUMERO?.replace(/\D/g, "") || null;
  const disponiveis = gifts.filter((g) => g.status === "disponivel").length;

  const groups = groupByComodo(gifts).map((g) => ({
    comodo: g.comodo,
    // preço nunca vai para o cliente
    gifts: g.gifts.map(
      ({ id, nome, comodo, descricao, link_loja, imagem_url, status }) => ({
        id, nome, comodo, descricao, link_loja, imagem_url, status,
      }),
    ),
  }));

  return (
    <>
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          🏡 Lista de presentes da casa nova
        </h1>
        {mensagem?.trim() && (
          <p className="mt-3 whitespace-pre-line text-muted-foreground">{mensagem}</p>
        )}
        <p className="mt-3 text-sm font-medium">
          {disponiveis} de {gifts.length} presentes ainda disponíveis
        </p>
      </header>
      {gifts.length === 0 ? (
        <p className="text-muted-foreground">Nenhum presente cadastrado ainda.</p>
      ) : (
        <GiftBrowser groups={groups} whatsapp={whatsapp} />
      )}
    </>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <Suspense
        fallback={<p className="text-muted-foreground">Carregando presentes…</p>}
      >
        <Lista />
      </Suspense>
    </main>
  );
}
