import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Calculator, Check, ListChecks, Minus, Pause, Pencil, Play, Plus, RotateCcw, Sun, SunDim, X } from "lucide-react";
import { legenda, lerReceita } from "../formatador.js";
import { duracao, relogio, usePersistido, useSegundo, useTelaAcesa } from "../loja.js";
import { Square } from "../desenhos.jsx";
import Desenho, { Peca, usePecas } from "./Desenho.jsx";
import { juntar, Nivel, Pontos } from "../ui.jsx";
import PassoAPasso from "./PassoAPasso.jsx";
import { Compartilhar } from "./Compartilhar.jsx";

function Cronometro({ cron, id }) {
  const ligado = cron.ativo?.id === id;
  useSegundo(ligado);
  return (
    <button type="button" onClick={() => cron.alternar(id)} aria-label={ligado ? "Pausar cronômetro" : "Ligar cronômetro"}
      className={juntar("flex min-h-12 items-center gap-2.5 rounded-full pr-4 pl-1.5 text-lg font-extrabold tabular-nums", ligado ? "bg-salvia-claro text-salvia-forte" : "bg-linho")}>
      <span className={juntar("grid size-9 place-items-center rounded-full text-white", ligado ? "bg-salvia-forte" : "bg-noite")}>{ligado ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}</span>
      {relogio(cron.segundos(id))}
    </button>
  );
}

function Detalhes({ r, fechar, editar, copiarReceita, zerar }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  const siglas = legenda(r.texto);
  return (
    <dialog ref={ref} onClose={fechar} onClick={(e) => e.target === ref.current && ref.current.close()} aria-label="Materiais e siglas" className="m-auto max-h-[86vh] w-[min(94vw,34rem)] overflow-auto rounded-[22px] bg-creme p-5 text-noite backdrop:bg-noite/60">
      <div className="flex items-start justify-between gap-2"><h2 className="pt-1.5 text-2xl">{r.nome}</h2><button type="button" aria-label="Fechar" className="grid size-11 flex-none place-items-center rounded-full hover:bg-linho" onClick={() => ref.current.close()}><X /></button></div>
      <p className="mt-2 flex flex-wrap items-center gap-3"><Nivel nivel={r.nivel} />{r.agulha && <span>Agulha {String(r.agulha).replace(".", ",")} mm</span>}{r.tempo && <span>{r.tempo}</span>}</p>
      {(r.autoria || r.credito) && <p className="mt-3 rounded-2xl bg-lavanda-claro p-3 text-sm">{r.autoria || r.credito}</p>}
      <h3 className="mt-5 text-lg">Materiais</h3>
      <ul className="mt-1 list-disc pl-5 marker:text-rosa">{(r.materiais || []).map((m) => <li key={m}>{m}</li>)}</ul>
      {siglas.length > 0 && <><h3 className="mt-5 text-lg">Siglas desta receita</h3><dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-4">{siglas.map(([k, v]) => <div key={k} className="contents"><dt className="font-extrabold">{k}</dt><dd>{v}</dd></div>)}</dl></>}
      <div className="mt-5 flex flex-wrap gap-2 border-t-2 border-dashed border-trama pt-4">
        <button type="button" className="botao flex-1" onClick={() => (r.autoral ? editar(r) : copiarReceita(r))}><Pencil size={18} />{r.autoral ? "Editar" : "Fazer minha versão"}</button>
        <Compartilhar receita={r} className="flex-1" />
        <button type="button" className="botao w-full text-rosa-forte" onClick={() => { zerar(); ref.current.close(); }}><RotateCcw size={18} />Recomeçar do zero</button>
      </div>
    </dialog>
  );
}

export default function Crochetar({ receita: r, prog, mudar, cron, ir, avisar, editar, copiarReceita, precificar, novaReceita }) {
  const { blocos, passos } = useMemo(() => lerReceita(r.texto), [r.texto]);
  const total = passos.length, livre = !total;
  const feitas = livre ? prog.feitas : Math.min(prog.feitas, total);
  const fim = !livre && feitas >= total;
  const passo = passos[feitas], ativo = passo?.bloco ?? -1, bloco = blocos[ativo];
  const [detalhes, setDetalhes] = useState(false);
  const [guardada, guardarVista] = usePersistido("vista", "receita");
  const [vista, setVistaAqui] = useState(guardada);
  const setVista = (v) => { setVistaAqui(v); guardarVista(v); };
  const verDesenho = vista === "desenho" && !livre, verAula = vista === "passos" && !livre, verReceita = !verDesenho && !verAula;
  const aula = useRef(null);
  useEffect(() => { aula.current?.scrollTo({ top: 0 }); }, [feitas]);
  const pecas = usePecas(r);
  const pecaAtual = pecas.find((p) => feitas < p.fim);
  const parteFeita = bloco?.motivo ? Math.min(1, prog.motivo / bloco.motivo) : 0;
  const [acesa, alternarAcesa] = useTelaAcesa(avisar);
  const lista = useRef(null), linhas = useRef([]);
  const [barra, setBarra] = useState(null);

  // A barra de marca-texto mede a carreira ativa e desliza até ela.
  useLayoutEffect(() => {
    const medir = () => { const el = linhas.current[ativo]; setBarra(el ? { y: el.offsetTop, h: el.offsetHeight } : null); };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(lista.current.firstElementChild);
    return () => ro.disconnect();
  }, [ativo, r.texto, vista]);
  useEffect(() => {
    const el = linhas.current[ativo], cx = lista.current;
    if (el) cx.scrollTo({ top: el.offsetTop - cx.clientHeight * 0.32, behavior: "smooth" });
    else if (fim) cx.scrollTo({ top: cx.scrollHeight, behavior: "smooth" });
  }, [ativo, fim, vista]);

  const somar = () => {
    if (fim) return;
    navigator.vibrate?.(18);
    mudar((p) => ({ feitas: Math.min(p.feitas, livre ? Infinity : total) + 1, motivo: 0 }));
    if (!livre && feitas + 1 >= total) cron.parar(r.id);
  };
  const voltar = () => { if (feitas) mudar(() => ({ feitas: feitas - 1, motivo: 0 })); };
  const pular = (b) => {
    if (b.inicio === feitas) return;
    const antes = { feitas, motivo: prog.motivo };
    mudar(() => ({ feitas: b.inicio, motivo: 0 }));
    avisar(`Marcador na Carr. ${b.de}.`, () => mudar(() => antes));
  };
  /** Tocar numa carreira do desenho: tudo antes dela fica pronto e o trabalho continua nela. */
  const tocarDesenho = (i) => {
    if (i === feitas) return somar();
    const antes = { feitas, motivo: prog.motivo };
    mudar(() => ({ feitas: i, motivo: 0 }));
    avisar(`Marcador na Carr. ${passos[i].n}.`, () => mudar(() => antes));
  };
  const zerar = () => {
    const antes = { ...prog, segundos: cron.segundos(r.id) };
    cron.descartar(r.id);
    mudar(() => ({ feitas: 0, motivo: 0, segundos: 0 }));
    avisar("Contador e cronômetro zerados.", () => mudar(() => antes));
  };
  const teclas = useRef();
  teclas.current = { somar, voltar };
  useEffect(() => {
    const f = (e) => {
      if (detalhes || document.querySelector("dialog[open]")) return;
      if (["ArrowRight", "ArrowDown"].includes(e.key)) { e.preventDefault(); teclas.current.somar(); }
      if (["ArrowLeft", "ArrowUp"].includes(e.key)) { e.preventDefault(); teclas.current.voltar(); }
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [detalhes]);

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex-none border-b border-trama bg-creme">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-2 py-2 sm:px-4">
          <button type="button" aria-label="Voltar" onClick={() => ir(r.autoral ? "autorais" : "receitas")} className="grid size-11 flex-none place-items-center rounded-full hover:bg-linho"><ArrowLeft /></button>
          <h1 className="line-clamp-2 min-w-0 flex-1 text-xl sm:text-2xl">{r.nome}</h1>
          <button type="button" onClick={() => setDetalhes(true)} className="botao !min-h-11 !px-3"><ListChecks size={19} />Materiais</button>
          <div className="flex w-full items-center justify-between gap-2 px-1 sm:w-auto">
            <Cronometro cron={cron} id={r.id} />
            <button type="button" aria-pressed={acesa} onClick={alternarAcesa} className={juntar("flex min-h-12 items-center gap-2 rounded-full px-4 font-bold", acesa ? "bg-mostarda" : "bg-linho")}>
              {acesa ? <Sun size={20} /> : <SunDim size={20} />}{acesa ? "Tela acesa" : "Manter acesa"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col md:flex-row md:gap-5 md:p-5">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white md:rounded-[22px] md:border md:border-trama">
        {!livre && (
          <div className="grid flex-none grid-cols-3 gap-1.5 border-b border-trama bg-linho p-1.5" role="group" aria-label="Como ver a receita">
            {[["receita", "Receita", verReceita], ["passos", "Passo a passo", verAula], ["desenho", "Desenho", verDesenho]].map(([v, n, on]) => <button type="button" key={v} aria-pressed={on} onClick={() => setVista(v)} className={juntar("min-h-11 rounded-xl text-[15px] font-bold sm:text-base", on ? "bg-white shadow-sm" : "text-noite-suave")}>{n}</button>)}
          </div>
        )}
        {verDesenho && <Desenho receita={r} feitas={feitas} parte={parteFeita} tocar={tocarDesenho} className="flex-1 p-3 sm:p-4" />}
        {verAula && <div ref={aula} className="min-h-0 flex-1 overflow-y-auto"><PassoAPasso blocos={blocos} ativo={ativo} passo={passo} bloco={bloco} feitas={feitas} fim={fim} /></div>}
        <div ref={lista} className={juntar("relative min-h-0 flex-1 overflow-y-auto", !verReceita && "hidden")}>
          <div className="relative px-3 py-3 sm:px-4">
            {barra && <div className="marca-texto absolute inset-x-1.5 top-0 rounded-xl bg-mostarda" style={{ transform: `translateY(${barra.y}px)`, height: barra.h }} />}
            {blocos.map((b, i) => {
              if (b.tipo === "parte") return <h2 key={i} className="relative px-3 pt-5 pb-1 text-xl first:pt-1">{b.texto}</h2>;
              if (b.tipo === "nota") return <p key={i} className="relative px-3 py-2 text-noite-suave">{b.texto}</p>;
              const feito = feitas >= b.fim, agora = i === ativo;
              return (
                <button type="button" key={i} ref={(el) => { linhas.current[i] = el; }} onClick={() => pular(b)} aria-current={agora ? "step" : undefined}
                  className={juntar("relative flex w-full gap-3 rounded-xl px-3 py-2.5 text-left text-[17px]", feito && "text-noite-suave", !agora && "hover:bg-linho/70")}>
                  <span className={juntar("mt-0.5 grid size-6 flex-none place-items-center rounded-md border-2", feito ? "border-salvia-forte bg-salvia-forte text-white" : agora ? "border-noite" : "border-trama")}>{feito && <Check size={16} strokeWidth={3} />}</span>
                  <span className="min-w-0 break-words"><b className={feito || agora ? "" : "text-rosa-forte"}>Carr. {b.de}{b.ate > b.de && `-${b.ate}`}:</b> <Pontos texto={b.texto} />{b.total && <b> ({b.total})</b>}
                    {agora && b.ate > b.de && <span className="block text-[15px] font-bold">Você está na {feitas - b.inicio + 1}ª de {b.ate - b.de + 1} iguais</span>}</span>
                </button>
              );
            })}
            {livre && <p className="px-3 py-4">Esta receita não tem carreiras numeradas, então o contador é livre.</p>}
          </div>
        </div>
        </div>

        <div className="flex-none border-t border-trama bg-creme p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] md:flex md:w-[22rem] md:flex-col md:border-0 md:bg-transparent md:p-0 lg:w-[26rem]">
          {fim ? (
            <div className="costura relative flex flex-col items-center justify-center rounded-[26px] bg-salvia-claro p-6 text-center text-salvia-forte md:flex-1">
              <Square className="size-24 md:size-40" /><h2 className="mt-3 text-2xl">Peça pronta!</h2>
              <p className="text-noite">{total} carreiras{cron.segundos(r.id) >= 60 && ` em ${duracao(cron.segundos(r.id))}`}</p>
              <div className="relative z-10 mt-4 flex flex-wrap justify-center gap-2"><button type="button" className="botao botao-principal" onClick={() => precificar(r.id)}><Calculator size={18} />Quanto cobrar</button><button type="button" className="botao" onClick={voltar}><Minus size={18} />Voltar 1</button><button type="button" className="botao" onClick={zerar}><RotateCcw size={18} />Fazer outra</button></div>
            </div>
          ) : (
            <>
              <button type="button" onClick={somar} aria-label={`Concluir ${passo ? "carreira " + passo.n : "carreira"} e somar 1`}
                className={juntar("costura relative flex w-full touch-manipulation items-center gap-4 rounded-[26px] bg-rosa-forte px-6 text-left text-white transition-transform select-none active:scale-[.98] md:min-h-0 md:flex-1 md:flex-col md:justify-center md:text-center", verAula ? "min-h-24" : "min-h-40")}>
                <span className={juntar("flex-none rounded-2xl bg-creme p-1.5", verAula && "hidden md:block")}>{pecaAtual && !verDesenho ? <Peca peca={pecaAtual} feitas={feitas} parte={parteFeita} className="size-20 md:size-36 lg:size-44" /> : <Square className="size-20 md:size-36 lg:size-44" progresso={livre ? 1 : feitas / total} />}</span>
                <span className="min-w-0 flex-1 md:flex-none">
                  <span className="block truncate text-[15px] font-bold">{passo?.parte || (livre ? "Carreiras feitas" : "Carreira")}</span>
                  <span className={juntar("block leading-none font-extrabold tabular-nums md:text-8xl", verAula ? "text-4xl" : "text-7xl")}>{passo ? passo.n : feitas}</span>
                  {!livre && <span className="mt-1 block text-[15px]">{feitas} de {total} prontas</span>}
                </span>
                <span className="text-4xl font-extrabold md:text-3xl">+1</span>
              </button>
              <div className="mt-2.5 flex gap-2.5">
                <button type="button" className="botao !min-h-14 flex-none !px-5 text-xl" onClick={voltar} disabled={!feitas} aria-label="Voltar uma carreira">−1</button>
                <div className="flex min-h-14 flex-1 items-center justify-between rounded-2xl bg-lavanda-claro px-1.5 text-lavanda-forte" role="group" aria-label="Contador de repetições">
                  <button type="button" className="grid size-11 place-items-center rounded-xl bg-white disabled:opacity-40" aria-label="Menos uma repetição" disabled={!prog.motivo} onClick={() => mudar((p) => ({ motivo: Math.max(0, p.motivo - 1) }))}><Minus size={20} /></button>
                  <span className="text-center leading-tight"><b className="block text-xl tabular-nums">{prog.motivo}{bloco?.motivo ? ` de ${bloco.motivo}` : ""}</b><span className="text-sm">repetições</span></span>
                  <button type="button" className="grid size-11 place-items-center rounded-xl bg-lavanda-forte text-white disabled:opacity-40" aria-label="Mais uma repetição" disabled={!!bloco?.motivo && prog.motivo >= bloco.motivo} onClick={() => { navigator.vibrate?.(10); mudar((p) => ({ motivo: p.motivo + 1 })); }}><Plus size={20} /></button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      {detalhes && <Detalhes r={r} fechar={() => setDetalhes(false)} editar={editar} copiarReceita={copiarReceita} zerar={zerar} />}
    </div>
  );
}
