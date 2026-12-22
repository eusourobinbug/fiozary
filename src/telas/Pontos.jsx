import { useEffect, useRef } from "react";
import { ArrowLeft, Lightbulb, PlayCircle } from "lucide-react";
import { AULAS } from "../aulas.js";
import Cena from "./Cena.jsx";
import { juntar } from "../ui.jsx";

export const assistir = (id) => "https://www.youtube.com/watch?v=" + id;
export const procurarVideo = (nome) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(nome.replace(/\s*\(\d+\)$/, "") + " crochê passo a passo");
export const LinkVideo = ({ href, children, className }) => <a href={href} target="_blank" rel="noopener noreferrer" className={juntar("botao", className)}><PlayCircle size={20} className="flex-none text-rosa-forte" />{children}</a>;

export function Aula({ aula: a, className }) {
  return (
    <section className={className} aria-label={"Aula: " + a.nome}>
      <h3 className="text-xl">{a.nome}{a.sigla && a.sigla.toLowerCase() !== a.nome.toLowerCase() && <span className="font-sans text-base font-bold text-noite-suave"> ({a.sigla})</span>}</h3>
      <p className="text-noite-suave">{a.oque}</p>
      <ol className="mt-3 grid grid-cols-1 gap-3 min-[460px]:grid-cols-2 xl:grid-cols-3">
        {a.passos.map(([frase, cena], i) => (
          <li key={i} className="overflow-hidden rounded-2xl border border-trama bg-white">
            <Cena cena={cena} titulo={`Desenho do passo ${i + 1}`} className="w-full bg-linho" />
            <p className="flex gap-2.5 p-3"><b className="grid size-7 flex-none place-items-center rounded-full bg-rosa-forte text-sm text-white">{i + 1}</b><span>{frase}</span></p>
          </li>
        ))}
      </ol>
      <p className="mt-3 flex gap-2.5 rounded-2xl bg-mostarda-claro p-3"><Lightbulb size={21} className="flex-none text-mostarda-forte" />{a.dica}</p>
      {a.video && <LinkVideo href={assistir(a.video)} className="mt-3">Ver em vídeo</LinkVideo>}
    </section>
  );
}

export default function Pontos({ ir }) {
  const topo = useRef(null);
  useEffect(() => { document.title = "Fiozary"; }, []);
  return (
    <div ref={topo} className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => ir("inicio")} aria-label="Voltar" className="grid size-11 flex-none place-items-center rounded-full hover:bg-linho"><ArrowLeft /></button>
        <h1 className="text-3xl">Aprender os pontos</h1>
      </div>
      <p className="mt-3 text-lg">Um movimento por vez. Comece pelos cinco primeiros: com eles você já faz muita coisa. Os desenhos mostram a mão direita; se você é canhoto, espelhe.</p>
      <div className="rolagem mt-4 lg:flex-wrap">{AULAS.map((a) => <button type="button" key={a.id} className="ficha" onClick={() => document.getElementById("aula-" + a.id).scrollIntoView({ behavior: "smooth" })}>{a.nome}</button>)}</div>
      <div className="mt-6 grid gap-10">{AULAS.map((a) => <div key={a.id} id={"aula-" + a.id} className="scroll-mt-20"><Aula aula={a} /></div>)}</div>
    </div>
  );
}
