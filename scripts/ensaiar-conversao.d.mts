import type { Sql } from "postgres";
import type { Copia, Resultado } from "./plano-059.mjs";

export function bancoTemporario(): Promise<{ sql: Sql; parar: () => Promise<void> }>;
export function ensaiar(sql: Sql, copia: Copia): Promise<Resultado>;
