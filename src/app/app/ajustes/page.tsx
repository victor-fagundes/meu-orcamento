import { redirect } from "next/navigation";
import CategoriasPage from "./categorias/page";

export const dynamic = "force-dynamic";

/** Menu de Ajustes. A partir de 960 px, com Categorias ao lado (051, R6). Endereço antigo com aba ou tipo vai a Categorias. */
export default async function AjustesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const query = new URLSearchParams();
  for (const [chave, valor] of Object.entries(sp)) {
    if (Array.isArray(valor)) {
      for (const item of valor) query.append(chave, item);
    } else if (valor) {
      query.set(chave, valor);
    }
  }
  const texto = query.toString();
  if (texto) redirect(`/app/ajustes/categorias?${texto}`);
  return <CategoriasPage searchParams={searchParams} />;
}
