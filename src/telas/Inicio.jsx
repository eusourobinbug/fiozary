import { Calculator, Camera, GraduationCap, Languages, Package, Play, Search, Wand2 } from "lucide-react";
import { Manta, Square } from "../desenhos.jsx";
import { lerReceita } from "../formatador.js";
import { duracao } from "../loja.js";
import { CartaoReceita } from "./Receitas.jsx";
import { juntar } from "../ui.jsx";

const ATALHOS = [
  ["pontos", "Aprender os pontos", "Desenho por desenho, com vídeo", GraduationCap, "bg-mostarda-claro text-mostarda-forte"],
  ["ferramentas", "Quanto cobrar", "Preço com fio, horas e lucro", Calculator, "bg-rosa-claro text-rosa-forte"],
  ["armarinho", "Meu armarinho", "Os fios que você tem em casa", Package, "bg-salvia-claro text-salvia-forte"],
  ["siglas", "Siglas BR e EUA", "Traduza receitas em inglês", Languages, "bg-lavanda-claro text-lavanda-forte"],
];

export default function Inicio({ receitas, progresso, cron, ir, novaReceita }) {
  const andamento = receitas
    .map((r) => ({ r, p: progresso[r.id], total: lerReceita(r.texto).passos.length }))
    .filter(({ p, total }) => p && p.feitas > 0 && (!total || p.feitas < total))
    .sort((a, b) => b.p.em - a.p.em);
  const atual = andamento[0];
  return (
    <>
      <section className="relative overflow-hidden bg-mostarda">
        <div className="relative h-48 overflow-hidden sm:h-60 md:absolute md:inset-y-0 md:right-0 md:left-[46%] md:h-auto">
          <Manta className="absolute -inset-10 h-[calc(100%+5rem)] w-[calc(100%+5rem)] -rotate-6" />
        </div>
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-20">
          <div className="md:w-[42%]">
            <h1 className="text-4xl lg:text-5xl">O que vamos crochetar hoje?</h1>
            <p className="mt-3 text-lg">Escreva do seu jeito e o Fiozary organiza em carreiras, com as siglas e a conta dos pontos.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="botao botao-principal !min-h-14 text-lg" onClick={() => novaReceita()}><Wand2 size={21} />Criar receita</button>
              <a href="#foto" className="botao !min-h-14 !border-noite/30 !bg-transparent text-lg hover:!bg-white/40"><Camera size={21} />Receita pela foto</a>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <a href="#receitas" className="retalho mt-6 flex items-center gap-4 p-4 hover:bg-linho sm:p-5">
          <span className="grid size-12 flex-none place-items-center rounded-full bg-lavanda-claro text-lavanda-forte"><Search size={24} /></span>
          <span><b className="block font-titulo text-xl font-normal">Buscar nas receitas</b><span className="text-noite-suave">Receitas do Fiozary, clássicas de domínio público e as receitas que você criar.</span></span>
        </a>
        {atual && (
          <section className="mt-8">
            <h2 className="mb-3 text-2xl">Na agulha</h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {andamento.slice(0, 4).map(({ r, p, total }) => (
                <button type="button" key={r.id} onClick={() => ir("crochetar-" + r.id)} className="retalho flex items-center gap-4 p-3 text-left hover:bg-linho">
                  <Square className="size-20 flex-none" progresso={total ? p.feitas / total : 0.5} />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate font-titulo text-lg font-normal">{r.nome}</b>
                    <span className="text-noite-suave">{total ? `${p.feitas} de ${total} carreiras` : `${p.feitas} carreiras`}{cron.segundos(r.id) >= 60 && `, ${duracao(cron.segundos(r.id))}`}</span>
                  </span>
                  <span className="grid size-12 flex-none place-items-center rounded-full bg-rosa-forte text-white"><Play size={20} fill="currentColor" /></span>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="mt-9">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 className="text-2xl">Receitas para começar já</h2>
            <a href="#receitas" className="grid min-h-11 flex-none place-items-center font-bold text-rosa-forte underline underline-offset-4">Ver todas</a>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {receitas.filter((r) => !r.autoral).slice(0, 8).map((r) => <CartaoReceita key={r.id} r={r} ir={ir} />)}
          </div>
        </section>

        <section className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ATALHOS.map(([rota, titulo, texto, Icone, cor]) => (
            <button type="button" key={titulo} onClick={() => ir(rota)} className={juntar("costura relative flex items-center gap-4 rounded-[22px] p-5 text-left sm:flex-col sm:items-start sm:p-6", cor)}>
              <Icone size={30} className="flex-none" />
              <span><b className="block font-titulo text-xl font-normal">{titulo}</b><span className="text-noite">{texto}</span></span>
            </button>
          ))}
        </section>
      </div>
    </>
  );
}
