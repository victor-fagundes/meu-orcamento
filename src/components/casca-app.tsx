"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CabecalhoTela, ShellApp } from "@meu-orcamento/design-system";
import type { AcaoNavegacao, IconName } from "@meu-orcamento/design-system";
import { AREAS, abaAtiva, caminhoComMes, navegacaoMesDaArea } from "@/components/casca-abas";
import { useMesDaTela } from "@/components/mes-da-tela";
import {
  ID_REGISTRAR_FLUTUANTE,
  ID_REGISTRAR_LATERAL,
  ProvedorRegistrar,
  useAcaoTelaAtual,
  useRegistrar,
  type AcaoTela,
  type OrigemRegistro,
} from "@/components/registrar-lancamento";
import { AncoraCabecalho, ProvedorSlotCabecalho } from "@/components/slot-cabecalho";

/** Telas com o botão flutuante abaixo de 720 px (067, R2; D-28). Ajustes e subtelas, não. */
const COM_FLUTUANTE = new Set(["resumo", "orcamento", "lancamentos", "ano"]);
/** Subtelas de Ajustes com ação própria também têm o flutuante (070, R6; D-31). */
const SUBTELAS_COM_FLUTUANTE = ["/app/ajustes/cartoes", "/app/ajustes/categorias"];
const ROTULO_REGISTRAR = "+ Registrar";
const NOME_REGISTRAR = "Registrar lançamento";

/** Telas com ação própria (070, R2): já abrem com "+ Novo", antes de a tela dizer qual é a ação, sem piscar "+ Registrar". */
function temAcaoPropria(pathname: string, aba: string | null): boolean {
  if (pathname.startsWith("/app/ajustes/categorias")) return aba !== "arquivados";
  return pathname.startsWith("/app/orcamento") || pathname.startsWith("/app/ajustes/cartoes");
}

/** "+ Registrar" direto, ou "+ Novo" com "Lançamento" e a ação da tela quando ela tem uma (070, R1, R2). */
function acaoDeCriar(
  id: string,
  origem: OrigemRegistro,
  registrar: (origem: OrigemRegistro) => void,
  acaoTela: AcaoTela | null,
  esperaAcao: boolean,
): AcaoNavegacao {
  if (!acaoTela && !esperaAcao) return { id, rotulo: ROTULO_REGISTRAR, nomeAcessivel: NOME_REGISTRAR, onPress: () => registrar(origem) };
  const opcoes = [{ valor: "lancamento", rotulo: "Lançamento" }];
  if (acaoTela) opcoes.push({ valor: "tela", rotulo: acaoTela.rotulo });
  return {
    id,
    rotulo: "+ Novo",
    nomeAcessivel: "Novo, abre opções",
    onPress: () => undefined,
    tituloOpcoes: "Novo",
    opcoes,
    onEscolher: (valor) => {
      if (valor === "lancamento") registrar(origem);
      else acaoTela?.abrir();
    },
  };
}

function mesDaQuery(raw: string | null): string | null {
  return raw && /^\d{4}-\d{2}$/.test(raw) ? raw : null;
}

export function CascaApp({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const mesDaTela = useMesDaTela();
  const area = AREAS.find((item) => item.id === abaAtiva(pathname));
  const competencia = mesDaQuery(params.get("mes")) ?? mesDaTela;
  return (
    <ProvedorSlotCabecalho>
      <ProvedorRegistrar mesDaTela={area?.pedeMes ? competencia : null}>
        <CascaMiolo>{children}</CascaMiolo>
      </ProvedorRegistrar>
    </ProvedorSlotCabecalho>
  );
}

function CascaMiolo({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const registrar = useRegistrar();
  const acaoTela = useAcaoTelaAtual();
  const esperaAcao = temAcaoPropria(pathname, params.get("aba"));
  const comFlutuante = COM_FLUTUANTE.has(abaAtiva(pathname)) || SUBTELAS_COM_FLUTUANTE.some((caminho) => pathname.startsWith(caminho));
  const ativa = abaAtiva(pathname);
  const area = AREAS.find((item) => item.id === ativa);
  const mesDaTela = useMesDaTela();
  const competencia = mesDaQuery(params.get("mes")) ?? mesDaTela;
  const mes = navegacaoMesDaArea(area ?? { pedeMes: false }, competencia);

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      <ShellApp
        abas={AREAS.map((item) => ({
          id: item.id,
          rotulo: item.rotulo,
          icone: item.icone as IconName,
        }))}
        ativa={ativa}
        onNavegar={(id) => {
          const destino = AREAS.find((item) => item.id === id);
          if (!destino) return;
          if (destino.pedeMes) {
            router.push(`${destino.endereco}?mes=${competencia}`);
            return;
          }
          router.push(destino.endereco);
        }}
        acaoPrincipal={acaoDeCriar(ID_REGISTRAR_LATERAL, "lateral", registrar, acaoTela, esperaAcao)}
        flutuante={comFlutuante ? acaoDeCriar(ID_REGISTRAR_FLUTUANTE, "flutuante", registrar, acaoTela, esperaAcao) : undefined}
        quebraCabecalho={ativa === "orcamento" || ativa === "lancamentos"}
        cabecalho={
          ativa === "ano" || ativa === "ajustes" ? null : (
            <>
              <CabecalhoTela
                titulo={area?.rotulo ?? ""}
                navegacaoMes={
                  mes && area
                    ? {
                        rotulo: mes.rotulo,
                        onAnterior: () => router.push(caminhoComMes(area.endereco, params.toString(), mes.anterior)),
                        onProximo: () => router.push(caminhoComMes(area.endereco, params.toString(), mes.proximo)),
                      }
                    : undefined
                }
              />
              <AncoraCabecalho />
            </>
          )
        }
      >
        <main id="conteudo" tabIndex={-1}>{children}</main>
      </ShellApp>
    </>
  );
}
