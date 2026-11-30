import { redirect } from "next/navigation";
import { EntrarForm } from "@/components/entrar-form";
import { lerSessao } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; sessao?: string }>;
}) {
  const session = await lerSessao();
  if (session) redirect("/app/resumo");
  const params = await searchParams;
  return <EntrarForm sessaoExpirada={params.sessao === "expirada"} next={params.next ?? null} />;
}
