import { redirect } from "next/navigation";
import { lerSessao } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await lerSessao();
  if (session) redirect("/app/resumo");
  redirect("/login");
}
