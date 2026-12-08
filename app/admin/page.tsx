import type { Metadata } from "next";
import { Suspense } from "react";
import AdminPanel from "@/components/AdminPanel";
import LoginForm from "@/components/LoginForm";
import { hasSession } from "@/lib/auth";
import { listGifts } from "@/lib/gifts";

export const metadata: Metadata = {
  title: "Admin | Lista de presentes",
  robots: { index: false, follow: false },
};

async function Conteudo() {
  if (!(await hasSession())) return <LoginForm />;
  const gifts = await listGifts();
  return <AdminPanel gifts={gifts} />;
}

export default function AdminPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <Suspense fallback={<p className="text-muted-foreground">Carregando…</p>}>
        <Conteudo />
      </Suspense>
    </main>
  );
}
