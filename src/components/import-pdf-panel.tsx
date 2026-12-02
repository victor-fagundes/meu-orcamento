"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Banner, CampoArquivo, formatarBRL, Select } from "@meu-orcamento/design-system";
import { compararFaturaAction, confirmPdfImportAction, parsePdfFaturaAction } from "@/app/actions/import-pdf";
import { datarLinhas, faltaAno, opcoesDoCampo, pedeAno, textoDiaMes } from "@/domain/ano-compra";
import {
  alternarLinha,
  ERRO_COMPARACAO,
  linhaMarcada,
  marcarDuplicatas,
  resumoDuplicatas,
  semMarca,
  type ModoEstorno,
} from "@/domain/duplicata-fatura";
import { confiancaDaLeitura, type PdfPreviewRow } from "@/domain/import-pdf";
import { aplicarData, aplicarValor, textoDoValor, valorComSinal } from "@/domain/import-pdf-valor";
import { textoMesAno } from "@/domain/lancamentos-lista";
import { ERRO_MES_FATURA, faltaMes } from "@/domain/mes-parcela";
import { MdFilledButton, MdOption, MdOutlinedButton, MdSelect } from "@/components/controles-ajuste";

type CartaoOpt = { id: string; apelido: string; diaFechamento: number | null };

const ID_MES = "mes-da-fatura";
const AJUDA_SO_PARCELAS = "Esta fatura só tem parcelas. Confirme o mês para importar.";
const AJUDA_SEM_ANO = "As datas desta fatura não têm ano. Confirme o mês para importar.";

export function ImportPdfPanel({ cartoes }: { cartoes: CartaoOpt[] }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [cartaoId, setCartaoId] = useState(cartoes[0]?.id ?? "");
  const [estornoMode, setEstornoMode] = useState<ModoEstorno>("ignore");
  const [issuer, setIssuer] = useState<string | null>(null);
  /** A prévia como a leitura trouxe: a confiança sai dela (052, R9). */
  const [lida, setLida] = useState<PdfPreviewRow[] | null>(null);
  const [mesDaImportacao, setMesDaImportacao] = useState("");
  const [preview, setPreview] = useState<PdfPreviewRow[] | null>(null);
  const [comparando, setComparando] = useState(false);
  const [erroComparacao, setErroComparacao] = useState(false);
  const [outroCartao, setOutroCartao] = useState<string | null>(null);
  // A prévia mais nova, para o clique em Confirmar logo depois de sair de um campo.
  const previaAtual = useRef<PdfPreviewRow[] | null>(null);
  const vezDaComparacao = useRef(0);
  const comparacao = useRef<Promise<boolean>>(Promise.resolve(true));
  const descricaoMudou = useRef(false);
  const focarMes = useRef(false);
  const [rascunho, setRascunho] = useState<{ n: number; texto: string } | null>(null);
  const [report, setReport] = useState<string | null>(null);
  const [mesEscolhido, setMesEscolhido] = useState<string | null>(null);
  const [erroMes, setErroMes] = useState(false);

  const fechamentoDe = (id: string) => cartoes.find((c) => c.id === id)?.diaFechamento ?? null;
  const opcoesDeMesDe = (rows: readonly PdfPreviewRow[]) =>
    opcoesDoCampo(rows, fechamentoDe(cartaoId), estornoMode, mesDaImportacao);
  const datar = (rows: readonly PdfPreviewRow[], mesFatura: string | null, id = cartaoId) =>
    datarLinhas(rows, { diaFechamento: fechamentoDe(id), mesFatura });

  /** Mês escolhido, se ainda está entre as opções (055, R4). */
  function mesValido(rows: readonly PdfPreviewRow[]): string | null {
    return mesEscolhido !== null && opcoesDeMesDe(rows).includes(mesEscolhido) ? mesEscolhido : null;
  }

  /** Mês que vale agora. Com o campo escondido (tudo desmarcado), a escolha segue dando o ano (056, R8). */
  function mesEmUso(rows: readonly PdfPreviewRow[]): string | null {
    const escondido = opcoesDeMesDe(rows).length === 0;
    return escondido && rows.some((r) => r.semAno) ? mesEscolhido : mesValido(rows);
  }

  function limparMes() {
    setMesEscolhido(null);
    setErroMes(false);
  }

  function guardarPrevia(rows: PdfPreviewRow[] | null) {
    previaAtual.current = rows;
    setPreview(rows);
  }

  function fecharPrevia() {
    vezDaComparacao.current += 1;
    guardarPrevia(null);
    setComparando(false);
    setErroComparacao(false);
    setOutroCartao(null);
    limparMes();
  }

  function comparar(rows: PdfPreviewRow[], cartao: string, mesFatura: string | null) {
    vezDaComparacao.current += 1;
    const vez = vezDaComparacao.current;
    setComparando(true);
    comparacao.current = compararFaturaAction({ cartaoId: cartao, preview: rows, mesFatura })
      .catch(() => ({ ok: false as const, error: ERRO_COMPARACAO }))
      .then((res) => {
        // Resposta velha: vale a comparação mais nova.
        if (vez !== vezDaComparacao.current) return false;
        setComparando(false);
        setErroComparacao(!res.ok);
        setOutroCartao(res.ok ? res.outroCartao : null);
        if (res.ok && previaAtual.current) guardarPrevia(marcarDuplicatas(previaAtual.current, res.duplicatas));
        return res.ok;
      });
  }

  /** Espera a comparação mais nova. false quando ela falhou. */
  async function comparacaoPronta(): Promise<boolean> {
    for (;;) {
      const vez = vezDaComparacao.current;
      const ok = await comparacao.current;
      if (vez === vezDaComparacao.current) return ok;
    }
  }

  function reset() {
    fecharPrevia();
    setRascunho(null);
    setIssuer(null);
    setLida(null);
    setReport(null);
    setError(null);
  }

  function updateRow(n: number, patch: Partial<PdfPreviewRow>) {
    const rows = previaAtual.current;
    if (rows) guardarPrevia(rows.map((r) => (r.n === n ? { ...r, ...patch } : r)));
  }

  function replaceRow(nova: PdfPreviewRow) {
    const rows = previaAtual.current;
    if (rows) guardarPrevia(rows.map((r) => (r.n === nova.n ? nova : r)));
  }

  /** Linha editada: perde a marca e a fatura é comparada de novo (054, R6). */
  function editarLinha(nova: PdfPreviewRow) {
    replaceRow(semMarca(nova));
    const rows = previaAtual.current;
    if (!rows) return;
    const mes = mesEmUso(rows);
    // Com as opções escondidas (todas desmarcadas), a escolha fica guardada.
    if (mes === null && opcoesDeMesDe(rows).length > 0) setMesEscolhido(null);
    const datadas = datar(rows, mes);
    guardarPrevia(datadas);
    comparar(datadas, cartaoId, mes);
  }

  /** Marcar ou desmarcar pode mostrar ou esconder o campo do mês. */
  function alternar(row: PdfPreviewRow, marcada: boolean) {
    replaceRow(alternarLinha(row, marcada));
    const rows = previaAtual.current;
    if (rows) guardarPrevia(datar(rows, mesEmUso(rows)));
  }

  function escolherMes(mes: string) {
    setMesEscolhido(mes);
    setErroMes(false);
    const antes = previaAtual.current;
    if (!antes) return;
    // Data nova: a marca da data antiga deixa de valer até a comparação.
    const rows = datar(antes, mes).map((row, i) => (row.dt === antes[i]!.dt ? row : semMarca(row)));
    guardarPrevia(rows);
    comparar(rows, cartaoId, mes);
  }

  function trocarCartao(id: string) {
    setCartaoId(id);
    limparMes();
    if (!previaAtual.current) return;
    const rows = datar(previaAtual.current, null, id).map(semMarca);
    guardarPrevia(rows);
    comparar(rows, id, null);
  }

  const duplicatas = preview?.filter((r) => r.duplicata && r.ok && !r.ignore && (!r.estorno || estornoMode === "R")).length ?? 0;
  // O campo fica desabilitado enquanto a confirmação roda: o foco espera.
  useEffect(() => {
    if (pending || !erroMes || !focarMes.current) return;
    focarMes.current = false;
    document.getElementById(ID_MES)?.focus();
  }, [pending, erroMes]);

  // Durante a comparação vale o resumo anterior: nada some nem aparece e move o botão.
  const [resumoFixo, setResumoFixo] = useState(0);
  useEffect(() => {
    if (!comparando) setResumoFixo(duplicatas);
  }, [comparando, duplicatas]);
  const noResumo = comparando ? resumoFixo : duplicatas;

  const meses = preview ? opcoesDeMesDe(preview) : [];
  const confidence = lida ? confiancaDaLeitura(datar(lida, preview ? mesEmUso(preview) : null)) : null;
  const anos = [...new Set(meses.map((mes) => mes.slice(0, 4)))];

  return (
    <section className="aj-block" style={{ marginTop: 16 }}>
      <h1 className="aj-h2">Importar fatura</h1>
      <p className="aj-help">
        PDF com texto selecionável. Processado em memória — o arquivo não é guardado.
      </p>

      {!cartoes.length ? (
        <p className="sheet-error">Cadastre um cartão acima antes de importar a fatura.</p>
      ) : (
        <>
          <MdSelect label="Cartão destino *" value={cartaoId} disabled={pending} onChange={trocarCartao}>
            {cartoes.map((c) => (
              <MdOption key={c.id} value={c.id}>
                {c.apelido}
              </MdOption>
            ))}
          </MdSelect>

          <CampoArquivo
            rotulo="Escolher PDF"
            aceita=".pdf,application/pdf"
            desabilitado={pending || !cartaoId}
            onArquivo={(file) => {
              const fd = new FormData();
              fd.set("file", file);
              start(async () => {
                setError(null);
                setReport(null);
                const res = await parsePdfFaturaAction(fd);
                if (!res.ok) {
                  setError(res.error);
                  fecharPrevia();
                  return;
                }
                setIssuer(res.issuer);
                setLida(res.preview);
                setMesDaImportacao(res.mesDaImportacao);
                limparMes();
                guardarPrevia(res.preview);
                comparar(res.preview, cartaoId, null);
              });
            }}
          />
        </>
      )}

      {preview ? (
        <div style={{ marginTop: 12 }}>
          <p className="aj-msg">
            Emissor: {issuer} · confiança {confidence}% ·{" "}
            {preview.filter(linhaMarcada).length} linha(s) ativas
          </p>
          {(confidence ?? 100) < 70 ? (
            <p className="sheet-error" role="alert">
              Confiança baixa — revise cada linha antes de confirmar.
            </p>
          ) : null}

          {erroComparacao || noResumo > 0 || outroCartao ? (
            <div className="imp-avisos">
              {erroComparacao ? (
                <>
                  <Banner tipo="erro">{ERRO_COMPARACAO}</Banner>
                  <MdOutlinedButton disabled={pending} onClick={() => comparar(preview, cartaoId, mesEmUso(preview))}>
                    Tentar de novo
                  </MdOutlinedButton>
                </>
              ) : null}
              {noResumo > 0 ? <Banner tipo="info">{resumoDuplicatas(noResumo)}</Banner> : null}
              {outroCartao ? (
                <Banner tipo="atencao">
                  {`Todas as compras desta fatura já estão no cartão ${outroCartao}. Confira o cartão antes de confirmar.`}
                </Banner>
              ) : null}
            </div>
          ) : null}

          {meses.length > 0 ? (
            <div className="imp-mes">
              <Select
                id={ID_MES}
                rotulo="Mês desta fatura *"
                placeholder="Escolha o mês"
                valor={mesValido(preview)}
                erro={erroMes ? ERRO_MES_FATURA : undefined}
                desabilitado={pending}
                onMudar={escolherMes}
                grupos={anos.map((ano) => ({
                  rotulo: ano,
                  opcoes: meses
                    .filter((mes) => mes.startsWith(ano))
                    .map((mes) => ({ valor: mes, rotulo: textoMesAno(mes) })),
                }))}
              />
              <p className="aj-help">{pedeAno(preview, estornoMode) ? AJUDA_SEM_ANO : AJUDA_SO_PARCELAS}</p>
            </div>
          ) : null}

          <MdSelect
            label="Estornos"
            value={estornoMode}
            onChange={(v) => setEstornoMode(v as ModoEstorno)}
          >
            <MdOption value="ignore">Ignorar</MdOption>
            <MdOption value="R">Importar como receita</MdOption>
          </MdSelect>

          <div className="ano-scroll">
            <table className="imp-tbl imp-tbl-pdf">
              <thead>
                <tr>
                  <th></th>
                  <th>Data</th>
                  <th>Descrição</th>
                  <th className="imp-tbl__numero">Valor</th>
                  <th>Parc.</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((r) => (
                  <tr key={r.n} className={linhaMarcada(r) ? "ok" : "er"}>
                    <td>
                      <input
                        type="checkbox"
                        title="Importar"
                        aria-label={`Importar linha ${r.n}`}
                        checked={linhaMarcada(r)}
                        disabled={!r.ok}
                        onChange={(e) => alternar(r, e.target.checked)}
                      />
                    </td>
                    <td>
                      {r.semAno && faltaAno(r) ? (
                        textoDiaMes(r.semAno)
                      ) : (
                        <input
                          className="imp-inline"
                          type="date"
                          aria-label={`Data da linha ${r.n}`}
                          value={r.dt || ""}
                          onChange={(e) =>
                            editarLinha(aplicarData(r, e.target.value || null))
                          }
                        />
                      )}
                    </td>
                    <td>
                      <input
                        className="imp-inline"
                        aria-label={`Descrição da linha ${r.n}`}
                        value={r.desc}
                        title={r.desc}
                        onChange={(e) => {
                          descricaoMudou.current = true;
                          updateRow(r.n, { desc: e.target.value });
                        }}
                        onBlur={() => {
                          if (!descricaoMudou.current) return;
                          descricaoMudou.current = false;
                          const atual = previaAtual.current?.find((linha) => linha.n === r.n);
                          if (atual) editarLinha(atual);
                        }}
                      />
                      <span className="aj-help">{r.itemHint}</span>
                    </td>
                    <td className="imp-tbl__numero">
                      <input
                        className="imp-inline"
                        aria-label={`Valor da linha ${r.n}`}
                        aria-invalid={r.erroValor ? true : undefined}
                        aria-describedby={r.erroValor ? `erro-valor-${r.n}` : undefined}
                        value={rascunho?.n === r.n ? rascunho.texto : textoDoValor(r)}
                        onChange={(e) => setRascunho({ n: r.n, texto: e.target.value })}
                        onBlur={() => {
                          if (rascunho?.n !== r.n) return;
                          if (rascunho.texto !== textoDoValor(r)) editarLinha(aplicarValor(r, rascunho.texto));
                          setRascunho(null);
                        }}
                      />
                      {r.erroValor && rascunho?.n !== r.n ? (
                        <span id={`erro-valor-${r.n}`} className="sheet-error" role="alert">
                          {r.erroValor}
                        </span>
                      ) : null}
                    </td>
                    <td>
                      {r.parcelaN && r.parcelaTotal
                        ? `${r.parcelaN}/${r.parcelaTotal}`
                        : "—"}
                      {r.estorno ? " · estorno" : ""}
                    </td>
                    <td>{statusDaLinha(r, estornoMode)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <MdFilledButton
            saiDoCampoNoClique
            style={{ marginTop: 12 }}
            disabled={
              pending ||
              !cartaoId ||
              erroComparacao ||
              ((confidence ?? 100) < 70 &&
                preview.some((r) => r.ok && !r.ignore && !r.dt && !faltaAno(r)))
            }
            onClick={() => {
              start(async () => {
                if (!(await comparacaoPronta()) || !previaAtual.current) return;
                const rows = previaAtual.current;
                const mesFatura = mesEmUso(rows);
                const gravar = rows.map((r) => linhaMarcada(r) && (!r.estorno || estornoMode === "R"));
                if (faltaMes(rows, gravar, { diaFechamento: fechamentoDe(cartaoId), mesFatura })) {
                  setErroMes(true);
                  focarMes.current = true;
                  return;
                }
                const res = await confirmPdfImportAction({ cartaoId, preview: rows, estornoMode, mesFatura });
                if (!res.ok) {
                  setError(res.error);
                  return;
                }
                setReport(
                  `PDF: importados ${res.imported} · ignorados ${res.skipped} · rejeitados ${res.rejected}${res.duplicates > 0 ? ` · duplicatas ${res.duplicates}` : ""}`,
                );
                fecharPrevia();
              });
            }}
          >
            Confirmar importação do PDF
          </MdFilledButton>
          {comparando ? (
            <p className="aj-msg" role="status">
              Comparando com os lançamentos já gravados…
            </p>
          ) : null}
        </div>
      ) : null}

      {report ? <p className="aj-msg">{report}</p> : null}
      {error ? <p className="sheet-error" role="alert">{error}</p> : null}
      {preview ? (
        <MdOutlinedButton style={{ marginTop: 8 }} onClick={reset}>
          Limpar
        </MdOutlinedButton>
      ) : null}
    </section>
  );
}

function statusDaLinha(row: PdfPreviewRow, estornoMode: ModoEstorno): string {
  if (row.ignore || row.erroValor) return "Ignorada";
  if (!row.ok) return row.why ?? "Ignorada";
  if (faltaAno(row) && (!row.estorno || estornoMode === "R")) return "Falta o mês";
  if (row.duplicata) return row.importarDuplicata ? "Duplicata · será importada" : "Duplicata";
  return formatarBRL(valorComSinal(row));
}
