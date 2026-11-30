import { redirect } from "next/navigation";
import { CriarContaForm } from "@/components/criar-conta-form";
import { lerSessao } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function CadastroPage() {
  const session = await lerSessao();
  if (session) redirect("/app/resumo");
  return <CriarContaForm />;
}
