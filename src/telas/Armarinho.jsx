import { useState } from "react";
import { Minus, Pencil, Plus, Search } from "lucide-react";
import { dinheiro, novoId, num } from "../loja.js";
import { BotaoApagar, Campo } from "../ui.jsx";

const VAZIO = { id: null, marca: "", cor: "", tom: "#e07a5f", tex: "", gramas: "100", quantidade: "1", preco: "" };

function Novelo({ tom }) {
  return (
    <svg viewBox="0 0 64 64" className="size-16 flex-none" aria-hidden="true" fill="none" strokeLinecap="round">
      <circle cx="31" cy="31" r="25" fill={tom} stroke="#3d405b" strokeOpacity=".25" strokeWidth="1.5" />
      <g stroke="#2a1d14" strokeOpacity=".28" strokeWidth="2.4"><path d="M10 22c14-10 30-8 42 4M7 32c14-10 34-8 47 4M10 42c12-8 28-7 38 3M22 8c-6 14-4 32 6 46M34 7c-5 14-3 34 8 45" /></g>
      <path d="M46 50c4 8 12 8 15 4" stroke={tom} strokeWidth="4" />
    </svg>
  );
}

export default function Armarinho({ fios, setFios, avisar }) {
  const [f, setF] = useState(VAZIO);
  const [aberto, setAberto] = useState(!fios.length);
  const [busca, setBusca] = useState("");
  const muda = (c) => (e) => { const v = e.target.value; setF((x) => ({ ...x, [c]: v })); };
  const salvar = (e) => {
    e.preventDefault();
    const fio = { ...f, id: f.id || novoId(), quantidade: Math.round(num(f.quantidade)) };
    setFios((l) => (f.id ? l.map((x) => (x.id === f.id ? fio : x)) : [fio, ...l]));
    avisar(f.id ? "Fio atualizado." : "Fio guardado no armarinho.");
    setF({ ...VAZIO, marca: f.id ? "" : f.marca, tex: f.id ? "" : f.tex });
    if (f.id) setAberto(false);
  };
  const qtd = (id, d) => setFios((l) => l.map((x) => (x.id === id ? { ...x, quantidade: Math.max(0, x.quantidade + d) } : x)));
  const apagar = (x) => { setFios((l) => l.filter((y) => y.id !== x.id)); avisar("Fio apagado.", () => setFios((l) => [x, ...l])); };
  const lista = fios.filter((x) => `${x.marca} ${x.cor} tex ${x.tex}`.toLowerCase().includes(busca.trim().toLowerCase()));
  const novelos = fios.reduce((a, x) => a + x.quantidade, 0), peso = fios.reduce((a, x) => a + x.quantidade * num(x.gramas), 0), valor = fios.reduce((a, x) => a + x.quantidade * num(x.preco), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Meu armarinho</h1>
        {!aberto && <button type="button" className="botao botao-principal" onClick={() => { setF(VAZIO); setAberto(true); }}><Plus size={20} />Novo fio</button>}
      </div>
      {fios.length > 0 && <p className="mt-2 text-lg">{novelos} {novelos === 1 ? "novelo" : "novelos"}, {peso.toLocaleString("pt-BR")} g{valor > 0 && `, ${dinheiro(valor)} em fios`}</p>}
      {aberto && (
        <form onSubmit={salvar} className="mt-5 rounded-[22px] bg-salvia-claro p-4 sm:p-6">
          <h2 className="text-xl">{f.id ? "Editar fio" : "Guardar um fio"}</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Campo id="fio-marca" rotulo="Marca ou linha" className="col-span-2"><input id="fio-marca" required className="campo" placeholder="Nome que está no rótulo" value={f.marca} onChange={muda("marca")} /></Campo>
            <Campo id="fio-cor" rotulo="Cor" className="col-span-2"><div className="flex gap-2"><input id="fio-tom" type="color" aria-label="Tom da cor" className="h-[46px] w-14 flex-none rounded-2xl border-[1.5px] border-trama bg-white p-1" value={f.tom} onChange={muda("tom")} /><input id="fio-cor" required className="campo" placeholder="Ex.: rosa antigo" value={f.cor} onChange={muda("cor")} /></div></Campo>
            <Campo id="fio-tex" rotulo="Tex"><input id="fio-tex" className="campo" inputMode="numeric" placeholder="492" value={f.tex} onChange={muda("tex")} /></Campo>
            <Campo id="fio-gramas" rotulo="Gramas por novelo"><input id="fio-gramas" className="campo" inputMode="decimal" value={f.gramas} onChange={muda("gramas")} /></Campo>
            <Campo id="fio-qtd" rotulo="Quantidade"><input id="fio-qtd" className="campo" inputMode="numeric" value={f.quantidade} onChange={muda("quantidade")} /></Campo>
            <Campo id="fio-preco" rotulo="Preço (R$)"><input id="fio-preco" className="campo" inputMode="decimal" placeholder="Opcional" value={f.preco} onChange={muda("preco")} /></Campo>
          </div>
          <div className="mt-4 flex gap-2"><button className="botao botao-principal">{f.id ? "Salvar mudanças" : "Guardar fio"}</button>{(fios.length > 0 || f.id) && <button type="button" className="botao" onClick={() => { setAberto(false); setF(VAZIO); }}>Fechar</button>}</div>
        </form>
      )}
      {fios.length > 4 && <div className="relative mt-5"><Search size={20} className="absolute top-3.5 left-4 text-noite-suave" /><input id="busca-fio" type="search" aria-label="Buscar fio" className="campo !pl-11" placeholder="Buscar por marca, cor ou tex" value={busca} onChange={(e) => setBusca(e.target.value)} /></div>}
      {!fios.length && <p className="mt-5 text-center text-noite-suave">Os fios guardados aparecem aqui e também na calculadora de preço.</p>}
      <ul className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {lista.map((x) => (
          <li key={x.id} className="retalho p-4">
            <div className="flex items-center gap-4"><Novelo tom={x.tom} /><div className="min-w-0"><h2 className="text-lg break-words">{x.marca}</h2><p>{x.cor}</p><p className="text-sm text-noite-suave">{[x.tex && "tex " + x.tex, x.gramas && x.gramas + " g", num(x.preco) && dinheiro(num(x.preco))].filter(Boolean).join(", ")}</p></div></div>
            <div className="mt-3 flex items-center gap-2">
              <button type="button" className="botao !px-3" aria-label="Menos um novelo" onClick={() => qtd(x.id, -1)}><Minus size={18} /></button>
              <b className="min-w-8 text-center text-xl tabular-nums">{x.quantidade}</b>
              <button type="button" className="botao !px-3" aria-label="Mais um novelo" onClick={() => qtd(x.id, 1)}><Plus size={18} /></button>
              <button type="button" className="botao ml-auto !px-3" aria-label={`Editar ${x.marca} ${x.cor}`} onClick={() => { setF({ ...x, quantidade: String(x.quantidade) }); setAberto(true); scrollTo({ top: 0, behavior: "smooth" }); }}><Pencil size={18} /></button>
              <BotaoApagar so_icone rotulo={`Apagar ${x.marca} ${x.cor}`} aoApagar={() => apagar(x)} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
