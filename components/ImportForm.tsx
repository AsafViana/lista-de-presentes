"use client";

import { useMemo, useState, useTransition } from "react";
import { importGifts } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { COMODOS, type Comodo } from "@/lib/comodos";
import { adivinharComodo, normalizar, parseLista } from "@/lib/import";

type Linha = { nome: string; comodo: Comodo | null; existe: boolean };

function ComodoSelect({
  value,
  onChange,
  placeholder = "Cômodo…",
  id,
}: {
  value: Comodo | null;
  onChange: (c: Comodo | null) => void;
  placeholder?: string;
  id?: string;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as Comodo | null)}>
      <SelectTrigger id={id} size="sm" className="w-36" aria-invalid={!value || undefined}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {COMODOS.map((c) => (
          <SelectItem key={c} value={c}>
            {c}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function ImportForm({
  existentes,
  onDone,
}: {
  existentes: string[];
  onDone: (n: number) => void;
}) {
  const [texto, setTexto] = useState("");
  const [padrao, setPadrao] = useState<Comodo | null>(null);
  const [ajustes, setAjustes] = useState<Record<string, Comodo | null>>({});
  const [erro, setErro] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const jaExiste = useMemo(() => new Set(existentes.map(normalizar)), [existentes]);

  const linhas: Linha[] = useMemo(
    () =>
      parseLista(texto).map((nome) => {
        const k = normalizar(nome);
        return {
          nome,
          comodo: k in ajustes ? ajustes[k] : (adivinharComodo(nome) ?? padrao),
          existe: jaExiste.has(k),
        };
      }),
    [texto, ajustes, padrao, jaExiste],
  );

  const novas = linhas.filter((l) => !l.existe);
  const semComodo = novas.filter((l) => !l.comodo).length;

  function importar() {
    start(async () => {
      const r = await importGifts(
        novas.map((l) => ({ nome: l.nome, comodo: l.comodo ?? "" })),
      );
      if (!r.ok) return setErro(r.error ?? "Erro ao importar.");
      setErro(null);
      setTexto("");
      setAjustes({});
      onDone(r.count ?? novas.length);
    });
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="lista">Cole a lista (um presente por linha)</Label>
        <Textarea
          id="lista"
          rows={8}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={"- Jogo de pratos\n- Kit de toalhas\n- Edredom"}
        />
        <p className="text-xs text-muted-foreground">
          O cômodo é sugerido pelo nome. Ajuste o que precisar antes de importar.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Label htmlFor="padrao" className="font-normal">
          Cômodo para itens sem sugestão:
        </Label>
        <ComodoSelect id="padrao" value={padrao} onChange={setPadrao} placeholder="Nenhum" />
      </div>

      {linhas.length > 0 && (
        <ul className="divide-y divide-border rounded-lg border">
          {linhas.map((l) => (
            <li
              key={normalizar(l.nome)}
              className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
            >
              <span className={l.existe ? "text-muted-foreground line-through" : ""}>
                {l.nome}
                {l.existe && <span className="ml-2 no-underline">(já cadastrado)</span>}
              </span>
              {!l.existe && (
                <ComodoSelect
                  value={l.comodo}
                  onChange={(c) =>
                    setAjustes((a) => ({ ...a, [normalizar(l.nome)]: c }))
                  }
                />
              )}
            </li>
          ))}
        </ul>
      )}

      {erro && (
        <p role="alert" className="text-sm text-destructive">
          {erro}
        </p>
      )}
      {semComodo > 0 && (
        <p className="text-sm text-muted-foreground">
          Escolha o cômodo de {semComodo} {semComodo === 1 ? "item" : "itens"}.
        </p>
      )}
      <Button
        onClick={importar}
        disabled={pending || novas.length === 0 || semComodo > 0}
      >
        Importar {novas.length} {novas.length === 1 ? "presente" : "presentes"}
      </Button>
    </div>
  );
}
