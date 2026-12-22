import { useDeferredValue, useMemo, useState } from "react";
import { Clock, Search } from "lucide-react";
import { NIVEIS } from "../receitas.js";
import { acha, chaveDe, palavras, TIPOS } from "../tipos.js";
import { Capa } from "../desenhos.jsx";
import { Nivel } from "../ui.jsx";

const tipoReceita = (r) => r.tipo || (r.categoria === "vestuario" ? "roupas" : r.categoria);
const NOME_TIPO = Object.fromEntries(TIPOS.map((t) => [t.id, t.nome]));

export function CartaoReceita({ r, ir }) {
  return (
    <button type="button" onClick={() => ir("crochetar-" + r.id)} className="retalho group flex flex-col overflow-hidden text-left">
      <span className="block aspect-[4/3] w-full overflow-hidden"><span className="block h-full transition-transform duration-300 group-hover:scale-105"><Capa receita={r} /></span></span>
      <span className="flex flex-1 flex-col items-start gap-2 p-3 sm:p-4">
        <b className="font-titulo text-[17px] leading-snug font-normal sm:text-lg">{r.nome}</b>
        {r.origem === "fiozary" && <span className="text-sm text-noite-suave">Receita do Fiozary, por Robin Bug</span>}
        {r.origem === "classica" && <span className="text-sm text-noite-suave">Clássica de domínio público, com crédito da fonte</span>}
        <span className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5"><Nivel nivel={r.nivel} />
          {r.tempo && <span className="flex items-center gap-1 text-sm text-noite-suave"><Clock size={15} />{r.tempo}</span>}</span>
      </span>
    </button>
  );
}

const VAZIO = { busca: "", tipo: "", nivel: "", origem: "" };
let lembrado = { ...VAZIO }; // volta da receita com os mesmos filtros

export default function Receitas({ receitas, ir, novaReceita }) {
  const [filtro, setFiltro] = useState(lembrado);
  lembrado = filtro;
  const muda = (campo, v) => setFiltro((x) => ({ ...x, [campo]: v }));
  const { tipo, nivel, origem } = filtro;
  const busca = useDeferredValue(filtro.busca);
  const ps = useMemo(() => palavras(busca), [busca]);

  const lista = useMemo(() => receitas.filter((r) =>
    (!tipo || tipoReceita(r) === tipo) && (!nivel || r.nivel === nivel)
    && (origem !== "autorais" || r.autoral) && (origem !== "classicas" || r.origem === "classica") && (origem !== "fiozary" || r.origem === "fiozary")
    && acha(chaveDe(`${r.nome} ${r.fio || ""} ${NOME_TIPO[tipoReceita(r)] || ""}`), ps)),
  [receitas, tipo, nivel, origem, ps]);
  const filtrando = Object.values(filtro).some(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      <h1 className="text-3xl">Receitas</h1>
      <p className="mt-2 text-noite-suave">Nesta versão: receitas do Fiozary, clássicas de domínio público com crédito da fonte e as receitas que você criar no editor.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-[1fr_13rem_15rem]">
        <div className="relative col-span-2 lg:col-span-1"><Search size={20} className="absolute top-3.5 left-4 text-noite-suave" />
          <input id="busca-receita" type="search" aria-label="Buscar receita" className="campo !pl-11" placeholder="Ex.: boina, paninho, barrado" value={filtro.busca} onChange={(e) => muda("busca", e.target.value)} /></div>
        <select id="filtro-nivel" aria-label="Nível" className="campo" value={nivel} onChange={(e) => muda("nivel", e.target.value)}>
          <option value="">Todos os níveis</option>{NIVEIS.map((n) => <option key={n}>{n}</option>)}
        </select>
        <select id="filtro-origem" aria-label="Mostrar" className="campo" value={origem} onChange={(e) => muda("origem", e.target.value)}>
          <option value="">Todas</option><option value="fiozary">Do Fiozary</option><option value="classicas">Clássicas de domínio público</option><option value="autorais">Minhas autorais</option>
        </select>
      </div>
      <div className="rolagem mt-3 lg:flex-wrap" role="group" aria-label="Tipo de peça">
        <button type="button" className="ficha" aria-pressed={!tipo} onClick={() => muda("tipo", "")}>Tudo</button>
        {TIPOS.map((t) => <button type="button" key={t.id} className="ficha" aria-pressed={tipo === t.id} onClick={() => muda("tipo", tipo === t.id ? "" : t.id)}>{t.nome}</button>)}
      </div>
      <p className="mt-4 flex flex-wrap items-center gap-x-4 text-noite-suave" role="status">
        <span><b className="text-noite">{lista.length.toLocaleString("pt-BR")} {lista.length === 1 ? "receita" : "receitas"}</b></span>
        {filtrando && <button type="button" className="min-h-11 font-bold text-rosa-forte underline underline-offset-4" onClick={() => setFiltro(VAZIO)}>Limpar filtros</button>}
      </p>

      {lista.length > 0 && (
        <section className="mt-4">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">{lista.map((r) => <CartaoReceita key={r.id} r={r} ir={ir} />)}</div>
        </section>
      )}
      {!lista.length && (
        <div className="mt-10 text-center">
          <p className="text-lg">{origem === "autorais" ? "Nenhuma receita sua com esses filtros." : "Nenhuma receita com esses filtros. Tente uma palavra só."}</p>
          <button type="button" className="botao botao-principal mt-4" onClick={() => novaReceita()}>Criar receita</button>
        </div>
      )}
    </div>
  );
}
