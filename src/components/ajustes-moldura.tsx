"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Botao, Cartao, LinhaAjuste } from "@meu-orcamento/design-system";
import type { IconName } from "@meu-orcamento/design-system";
import { DialogoSair } from "@/components/dialogo-sair";

type Entrada = {
  rotulo: string;
  href: string;
  icone: IconName;
  atual: (caminho: string, aba: string | null) => boolean;
};

const MENU = "/app/ajustes";

const DIA_A_DIA: Entrada[] = [
  {
    rotulo: "Conta",
    href: "/app/ajustes/conta",
    icone: "person",
    atual: (caminho) => caminho.startsWith("/app/ajustes/conta"),
  },
  {
    rotulo: "Categorias e itens",
    href: "/app/ajustes/categorias",
    icone: "category",
    atual: (caminho, aba) => caminho.startsWith("/app/ajustes/categorias") && aba !== "arquivados",
  },
  {
    rotulo: "Cartões",
    href: "/app/ajustes/cartoes",
    icone: "credit_card",
    atual: (caminho) => caminho.startsWith("/app/ajustes/cartoes"),
  },
  {
    rotulo: "Limites de alerta",
    href: "/app/ajustes/limites",
    icone: "notifications",
    atual: (caminho) => caminho.startsWith("/app/ajustes/limites"),
  },
  {
    rotulo: "Itens arquivados",
    href: "/app/ajustes/categorias?aba=arquivados",
    icone: "archive",
    atual: (caminho, aba) => caminho.startsWith("/app/ajustes/categorias") && aba === "arquivados",
  },
];

const DADOS: Entrada[] = [
  {
    rotulo: "Importar planilha",
    href: "/app/ajustes/importar-planilha",
    icone: "table_chart",
    atual: (caminho) => caminho.startsWith("/app/ajustes/importar-planilha"),
  },
  {
    rotulo: "Importar fatura",
    href: "/app/ajustes/importar-fatura",
    icone: "description",
    atual: (caminho) => caminho.startsWith("/app/ajustes/importar-fatura"),
  },
  {
    rotulo: "Exportar",
    href: "/app/ajustes/exportar",
    icone: "upload",
    atual: (caminho) => caminho.startsWith("/app/ajustes/exportar"),
  },
  {
    rotulo: "Dados de exemplo",
    href: "/app/ajustes/exemplo",
    icone: "science",
    atual: (caminho) => caminho.startsWith("/app/ajustes/exemplo"),
  },
];

export function AjustesMoldura({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const aba = useSearchParams().get("aba");
  const [sair, setSair] = useState(false);
  // No endereço do menu, Categorias só aparece ao lado a partir de 960 px (051, R6).
  const [aoLado, setAoLado] = useState(false);

  useEffect(() => {
    const larga = window.matchMedia("(min-width: 960px)");
    const medir = () => setAoLado(larga.matches);
    medir();
    larga.addEventListener("change", medir);
    return () => larga.removeEventListener("change", medir);
  }, []);

  const caminho = pathname === MENU && aoLado ? `${MENU}/categorias` : pathname;
  // Só com o menu na tela, "Ajustes" é o título principal; com uma página ao lado, o título é o dela (065, R5).
  const soMenu = pathname === MENU && !aoLado;

  const abrir = (href: string) => router.push(href);
  const classe = pathname === MENU ? "mo-ajustes mo-ajustes--so-menu" : "mo-ajustes mo-ajustes--so-pagina";

  return (
    <div className={classe}>
      <nav className="mo-ajustes__menu" aria-label="Ajustes">
        {soMenu ? <h1 className="mo-ajustes__titulo">Ajustes</h1> : <p className="mo-ajustes__titulo">Ajustes</p>}
        <Grupo titulo="Dia a dia" entradas={DIA_A_DIA} caminho={caminho} aba={aba} onAbrir={abrir} />
        <Grupo titulo="Dados e arquivos" entradas={DADOS} caminho={caminho} aba={aba} onAbrir={abrir} />
        <LinhaAjuste
          icone="delete"
          rotulo="Excluir conta"
          destrutivo
          atual={pathname.startsWith("/app/ajustes/excluir")}
          onAbrir={() => abrir("/app/ajustes/excluir")}
        />
        <LinhaAjuste icone="logout" rotulo="Sair da conta" onAbrir={() => setSair(true)} />
      </nav>
      <div className="mo-ajustes__pagina">
        <div className="mo-ajustes__voltar">
          <Botao variante="texto" onPress={() => abrir(MENU)}>
            Voltar
          </Botao>
        </div>
        <Cartao rotulo="Ajustes"><>{children}</></Cartao>
      </div>
      <DialogoSair aberto={sair} onCancelar={() => setSair(false)} />
    </div>
  );
}

function Grupo({
  titulo,
  entradas,
  caminho,
  aba,
  onAbrir,
}: {
  titulo: string;
  entradas: Entrada[];
  caminho: string;
  aba: string | null;
  onAbrir: (href: string) => void;
}) {
  return (
    <div className="mo-ajustes__grupo">
      <p className="mo-ajustes__titulo">{titulo}</p>
      {entradas.map((entrada) => (
        <LinhaAjuste
          key={entrada.href}
          icone={entrada.icone}
          rotulo={entrada.rotulo}
          atual={entrada.atual(caminho, aba)}
          onAbrir={() => onAbrir(entrada.href)}
        />
      ))}
    </div>
  );
}
