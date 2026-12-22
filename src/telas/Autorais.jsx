import { ArrowRight, Pencil, Play, Plus } from "lucide-react";
import { Capa } from "../desenhos.jsx";
import { lerReceita } from "../formatador.js";
import { BotaoApagar, Nivel } from "../ui.jsx";
import { Compartilhar } from "./Compartilhar.jsx";

const ANTES = "faz um anel magico com 6 pontos baixos depois aumenta em todos na carreira 2";

export default function Autorais({ autorais, rascunho, ir, novaReceita, editar, apagar }) {
  const pendente = rascunho.texto.trim() || rascunho.nome.trim();
  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Minhas receitas autorais</h1>
        <span className="flex flex-wrap gap-2"><a href="#foto" className="botao">Receita pela foto</a><button type="button" className="botao botao-principal" onClick={() => novaReceita()}><Plus size={20} />Nova receita</button></span>
      </div>
      {pendente && (
        <button type="button" onClick={() => ir("editor")} className="mt-5 flex w-full items-center gap-4 rounded-[22px] bg-mostarda-claro p-4 text-left hover:bg-mostarda/60">
          <Pencil className="flex-none text-mostarda-forte" /><span className="min-w-0 flex-1"><b className="block truncate">{rascunho.nome || "Rascunho sem nome"}</b>Você parou no meio. Toque para continuar.</span><ArrowRight className="flex-none" />
        </button>
      )}
      {!autorais.length && (
        <section className="mt-6 grid overflow-hidden rounded-[22px] bg-salvia-claro md:grid-cols-2">
          <div className="p-6 sm:p-9"><h2 className="text-2xl">Você escreve assim</h2><p className="mt-3 text-lg italic">{ANTES}</p></div>
          <div className="bg-salvia-forte p-6 text-white sm:p-9"><h2 className="text-2xl">E a receita sai assim</h2>
            <p className="mt-3 text-lg"><b>Carr. 1:</b> 6 pb no AM (6)</p><p className="text-lg"><b>Carr. 2:</b> 6 aum (12)</p>
            <button type="button" className="botao mt-5 !border-0" onClick={() => novaReceita({ texto: ANTES })}>Testar com esse texto</button></div>
        </section>
      )}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {autorais.map((r) => {
          const n = lerReceita(r.texto).passos.length;
          return (
            <article key={r.id} className="retalho overflow-hidden">
              <div className="flex gap-4 p-4">
                <div className="size-28 flex-none overflow-hidden rounded-2xl"><Capa receita={r} /></div>
                <div className="min-w-0 flex-1"><h2 className="text-xl break-words">{r.nome}</h2>
                  <p className="mt-1.5 mb-2 text-noite-suave">{n} carreiras{r.agulha && `, agulha ${String(r.agulha).replace(".", ",")} mm`}</p><Nivel nivel={r.nivel} /></div>
              </div>
              <div className="flex flex-wrap gap-2 border-t-2 border-dashed border-trama p-4">
                <button type="button" className="botao botao-principal flex-1" onClick={() => ir("crochetar-" + r.id)}><Play size={18} fill="currentColor" />Crochetar</button>
                <button type="button" className="botao" onClick={() => editar(r)}><Pencil size={18} />Editar</button>
                <Compartilhar receita={r} />
                <BotaoApagar so_icone rotulo={`Apagar ${r.nome}`} aoApagar={() => apagar(r.id)} />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
