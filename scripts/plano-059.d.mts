import type { Sql } from "postgres";

export type Tabela = { schema: string; nome: string; linhas: string[] };
export type Copia = { criadaEm: string; tabelas: Tabela[] };
export type Resultado = {
  diferencas: string[];
  itens?: number;
  valores?: number;
  somas?: { copia: number; semAno: number; ano2026: number };
  anos?: number[];
  lancamentos?: number;
};
export type RegistroDePublicacao = { pr: number; merge: string; publicacao: string | null; alvo: string | null };

export class ErroConhecido extends Error {}
export function motivo(erro: unknown): string;
export function conectar(endereco: string): Sql;
export function enderecoDoTerminal(): string;
export function lerTudo(sql: Sql): Promise<Tabela[]>;
export function copiar(sql: Sql, raiz: string, agora?: Date): Promise<{ pasta: string; tabelas: Tabela[] }>;
export function abrir(pasta: string): Copia;
export function restaurar(sql: Sql, copia: Copia): Promise<void>;
export function conferir(copia: Copia, atual: Tabela[]): Resultado;
export function mostrar(resultado: Resultado): void;
export function avaliarPublicacoes(registros: RegistroDePublicacao[]): string[];
