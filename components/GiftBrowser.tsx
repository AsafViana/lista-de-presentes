"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Comodo } from "@/lib/comodos";
import { cn } from "@/lib/utils";

export type PublicGift = {
  id: number;
  nome: string;
  comodo: Comodo;
  descricao: string | null;
  link_loja: string | null;
  imagem_url: string | null;
  status: "disponivel" | "dado";
};

type Group = { comodo: Comodo; gifts: PublicGift[] };

export default function GiftBrowser({
  groups,
  whatsapp,
}: {
  groups: Group[];
  whatsapp: string | null;
}) {
  const [filtro, setFiltro] = useState<Comodo | null>(null);
  const [alvo, setAlvo] = useState<PublicGift | null>(null);
  const [aberto, setAberto] = useState(false);

  function abrirModal(p: PublicGift) {
    setAlvo(p);
    setAberto(true);
  }

  function abrirWhatsApp() {
    if (!alvo || !whatsapp) return;
    const msg = `Olá! Vi a lista de presentes da casa nova e vou dar: *${alvo.nome}* (${alvo.comodo}) 🎁`;
    window.open(
      `https://wa.me/${whatsapp}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setAberto(false);
  }

  const visiveis = filtro ? groups.filter((g) => g.comodo === filtro) : groups;

  return (
    <>
      <nav aria-label="Filtrar por cômodo" className="mb-8 flex flex-wrap gap-2">
        <Button
          variant={filtro === null ? "default" : "outline"}
          aria-pressed={filtro === null}
          onClick={() => setFiltro(null)}
        >
          Todos
        </Button>
        {groups.map((g) => (
          <Button
            key={g.comodo}
            variant={filtro === g.comodo ? "default" : "outline"}
            aria-pressed={filtro === g.comodo}
            onClick={() => setFiltro(g.comodo)}
          >
            {g.comodo}
          </Button>
        ))}
      </nav>

      {visiveis.map((g) => (
        <section key={g.comodo} className="mb-10">
          <h2 className="mb-4 text-xl font-semibold">{g.comodo}</h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {g.gifts.map((p) => {
              const dado = p.status === "dado";
              return (
                <li key={p.id} className={cn("flex", dado && "opacity-50")}>
                  <Card className="w-full pt-0">
                    {p.imagem_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.imagem_url}
                        alt={p.nome}
                        loading="lazy"
                        className="h-48 w-full object-cover"
                      />
                    ) : (
                      <div aria-hidden className="h-2" />
                    )}
                    <CardHeader>
                      <CardTitle>{p.nome}</CardTitle>
                      {p.descricao && (
                        <CardDescription>{p.descricao}</CardDescription>
                      )}
                    </CardHeader>
                    {p.link_loja && (
                      <CardContent>
                        <a
                          href={p.link_loja}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(buttonVariants({ variant: "link" }), "px-0")}
                        >
                          Ver na loja
                        </a>
                      </CardContent>
                    )}
                    <CardFooter className="mt-auto">
                      {dado ? (
                        <Badge variant="secondary">Já foi dado ✓</Badge>
                      ) : (
                        whatsapp && (
                          <Button className="w-full" size="lg" onClick={() => abrirModal(p)}>
                            Vou dar este 🎁
                          </Button>
                        )
                      )}
                    </CardFooter>
                  </Card>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Avisar que vai dar este presente?</DialogTitle>
            <DialogDescription>{alvo?.nome}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button onClick={abrirWhatsApp}>Abrir WhatsApp</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
