'use client'

/**
 * Passos de histórico das aberturas sobrepostas (051, R7). Cada formulário, pergunta ou diálogo aberto
 * cria um passo com o mesmo endereço: voltar do navegador fecha só o de cima. Fechar de outro jeito
 * retira o passo, sem avisar o roteador da página.
 */

type Passo = { readonly href: string; readonly aoVoltar: () => void };

const pilha: Passo[] = [];
/** Passos que ficaram sem dono e ainda estão no histórico. */
let sobrando = 0;
let agendado = false;
/** Retirada pedida ao navegador, ainda sem resposta. */
let retirando = false;
/** Aberturas feitas durante a retirada: entram quando ela termina. */
let aCriar = 0;
let limite: ReturnType<typeof setTimeout> | undefined;
let ouvindo = false;

const MARCA = 'moPasso';
const criarPasso = () => window.history.pushState({ ...(window.history.state as object | null), [MARCA]: true }, '');
const ehPasso = (estado: unknown) => typeof estado === 'object' && estado !== null && MARCA in estado;

function terminarRetirada(): void {
  clearTimeout(limite);
  retirando = false;
  for (; aCriar > 0; aCriar -= 1) criarPasso();
}

function retirar(href: string): void {
  agendado = false;
  const quantos = sobrando;
  sobrando = 0;
  if (quantos === 0 || window.location.href !== href) return;
  retirando = true;
  limite = setTimeout(terminarRetirada, 1000);
  window.history.go(-quantos);
}

function aoVoltar(evento: PopStateEvent): void {
  if (retirando) {
    evento.stopImmediatePropagation();
    terminarRetirada();
    return;
  }
  const topo = pilha[pilha.length - 1];
  if (!topo) {
    // Passo antigo, de uma página deixada com a abertura aberta: pula, e a página já é a certa.
    if (ehPasso(evento.state)) {
      retirando = true;
      limite = setTimeout(terminarRetirada, 1000);
      window.history.back();
    }
    return;
  }
  if (window.location.href !== topo.href) {
    // Saiu da página: fecha tudo e deixa o roteador tratar.
    for (const passo of pilha.splice(0).reverse()) passo.aoVoltar();
    return;
  }
  evento.stopImmediatePropagation();
  pilha.pop();
  topo.aoVoltar();
}

/** Cria o passo e devolve a função que o retira. */
export function registrarPasso(aoFechar: () => void): () => void {
  if (!ouvindo) {
    window.addEventListener('popstate', aoVoltar, { capture: true });
    ouvindo = true;
  }
  const passo: Passo = { href: window.location.href, aoVoltar: aoFechar };
  pilha.push(passo);
  if (retirando) aCriar += 1;
  else if (sobrando > 0) sobrando -= 1;
  else criarPasso();

  return () => {
    const posicao = pilha.indexOf(passo);
    if (posicao < 0) return;
    pilha.splice(posicao, 1);
    if (window.location.href !== passo.href) return;
    if (aCriar > 0) {
      aCriar -= 1;
      return;
    }
    sobrando += 1;
    if (agendado) return;
    agendado = true;
    setTimeout(() => retirar(passo.href), 0);
  };
}

/** Espera os passos fechados saírem do histórico. Use antes de navegar logo depois de fechar. */
export async function historicoAssentado(): Promise<void> {
  const prazo = Date.now() + 1000;
  while ((pilha.length > 0 || agendado || retirando) && Date.now() < prazo) {
    await new Promise<void>((pronto) => setTimeout(pronto, 10));
  }
}
