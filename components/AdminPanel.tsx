"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { logout, removeGift, toggleGift } from "@/app/actions";
import GiftForm from "@/components/GiftForm";
import ImportForm from "@/components/ImportForm";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { COMODOS } from "@/lib/comodos";
import type { Gift } from "@/lib/gifts";
import { cn } from "@/lib/utils";

const brl = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function AdminPanel({ gifts }: { gifts: Gift[] }) {
  const [editing, setEditing] = useState<Gift | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [aba, setAba] = useState("um");
  const [aviso, setAviso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [excluir, setExcluir] = useState<Gift | null>(null);
  const [confirmando, setConfirmando] = useState(false);
  const [pending, start] = useTransition();

  function acao(fn: () => Promise<{ ok: boolean; error?: string }>) {
    start(async () => {
      const r = await fn();
      setErro(r.ok ? null : (r.error ?? "Erro."));
    });
  }

  function limparForm() {
    setEditing(null);
    setFormKey((k) => k + 1);
  }

  const grupos = COMODOS.map((c) => ({
    comodo: c,
    itens: gifts.filter((g) => g.comodo === c),
  })).filter((g) => g.itens.length > 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight">Gerenciar presentes</h1>
        <div className="flex items-center gap-2">
          <Link href="/" className={buttonVariants({ variant: "link" })}>
            Ver lista pública
          </Link>
          <form action={logout}>
            <Button type="submit" variant="outline">
              Sair
            </Button>
          </form>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Editar presente" : "Adicionar presentes"}</CardTitle>
        </CardHeader>
        <CardContent>
          {editing ? (
            <GiftForm key={`e${editing.id}-${formKey}`} editing={editing} onDone={limparForm} />
          ) : (
            <Tabs value={aba} onValueChange={(v) => setAba(String(v))}>
              <TabsList className="mb-4">
                <TabsTrigger value="um">Um por vez</TabsTrigger>
                <TabsTrigger value="texto">Importar texto</TabsTrigger>
              </TabsList>
              <TabsContent value="um">
                <GiftForm key={`n${formKey}`} editing={null} onDone={limparForm} />
              </TabsContent>
              <TabsContent value="texto">
                <ImportForm
                  existentes={gifts.map((g) => g.nome)}
                  onDone={(n) => {
                    setAviso(`${n} ${n === 1 ? "presente importado" : "presentes importados"}.`);
                    setTimeout(() => setAviso(null), 4000);
                  }}
                />
              </TabsContent>
            </Tabs>
          )}
          {aviso && (
            <p role="status" className="mt-4 text-sm text-muted-foreground">
              {aviso}
            </p>
          )}
        </CardContent>
      </Card>

      {erro && (
        <p role="alert" className="text-sm text-destructive">
          {erro}
        </p>
      )}

      {gifts.length === 0 && (
        <p className="text-muted-foreground">Nenhum presente cadastrado ainda.</p>
      )}

      {grupos.map(({ comodo, itens }) => (
        <section key={comodo}>
          <h2 className="mb-2 text-lg font-semibold">
            {comodo}{" "}
            <span className="text-muted-foreground">
              ({itens.filter((i) => i.status === "dado").length}/{itens.length})
            </span>
          </h2>
          <ul className="divide-y divide-border rounded-xl border bg-card">
            {itens.map((g) => {
              const dado = g.status === "dado";
              return (
                <li key={g.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                  <div className="text-sm">
                    <span className={cn(dado && "text-muted-foreground line-through")}>
                      {g.nome}
                    </span>
                    {g.preco != null && (
                      <span className="ml-2 text-muted-foreground">{brl(g.preco)}</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={dado ? "secondary" : "outline"}
                      disabled={pending}
                      onClick={() => acao(() => toggleGift(g.id))}
                    >
                      {dado ? "Dado ✓" : "Marcar como dado"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditing(g);
                        setFormKey((k) => k + 1);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={pending}
                      onClick={() => {
                        setExcluir(g);
                        setConfirmando(true);
                      }}
                    >
                      Excluir
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <AlertDialog open={confirmando} onOpenChange={setConfirmando}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir &quot;{excluir?.nome}&quot;?</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                setConfirmando(false);
                if (excluir) acao(() => removeGift(excluir.id));
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
