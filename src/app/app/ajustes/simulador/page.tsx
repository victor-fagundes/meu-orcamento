import { redirect } from "next/navigation";

/** O Simulador saiu do menu (D-12): o endereço antigo leva a Ajustes (051, R6). */
export default function SimuladorPage() {
  redirect("/app/ajustes");
}
