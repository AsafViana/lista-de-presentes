"use client";

import { useState, useTransition } from "react";
import { saveGift } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { COMODOS } from "@/lib/comodos";
import type { Gift } from "@/lib/gifts";

export default function GiftForm({
  editing,
  onDone,
}: {
  editing: Gift | null;
  onDone: () => void;
}) {
  const [comodo, setComodo] = useState<string | null>(editing?.comodo ?? null);
  const [dado, setDado] = useState(editing?.status === "dado");
  const [erro, setErro] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("comodo", comodo ?? "");
    if (editing) {
      fd.set("id", String(editing.id));
      if (dado) fd.set("dado", "on");
      else fd.delete("dado");
    }
    start(async () => {
      const r = await saveGift(fd);
      if (!r.ok) return setErro(r.error ?? "Erro ao salvar.");
      setErro(null);
      onDone();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="nome">Nome *</Label>
        <Input id="nome" name="nome" required defaultValue={editing?.nome} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="comodo">Cômodo *</Label>
        <Select value={comodo} onValueChange={(v) => setComodo(v as string | null)}>
          <SelectTrigger id="comodo" className="w-full">
            <SelectValue placeholder="Selecione…" />
          </SelectTrigger>
          <SelectContent>
            {COMODOS.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="preco">Preço (R$)</Label>
        <Input
          id="preco"
          name="preco"
          inputMode="decimal"
          placeholder="1.299,90"
          defaultValue={
            editing?.preco != null
              ? editing.preco.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })
              : ""
          }
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="descricao">Descrição</Label>
        <Textarea id="descricao" name="descricao" rows={3} defaultValue={editing?.descricao ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="link_loja">Link da loja</Label>
        <Input id="link_loja" name="link_loja" inputMode="url" placeholder="https://" defaultValue={editing?.link_loja ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="imagem_url">URL da imagem</Label>
        <Input id="imagem_url" name="imagem_url" inputMode="url" placeholder="https://" defaultValue={editing?.imagem_url ?? ""} />
      </div>
      {editing && (
        <Label className="flex items-center gap-2 font-normal">
          <Checkbox checked={dado} onCheckedChange={(v) => setDado(v === true)} />
          Já foi dado
        </Label>
      )}
      {erro && (
        <p role="alert" className="text-sm text-destructive">
          {erro}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {editing ? "Salvar alterações" : "Adicionar"}
        </Button>
        {editing && (
          <Button type="button" variant="outline" onClick={onDone}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}
