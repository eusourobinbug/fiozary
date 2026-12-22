import { useRef, useState } from "react";
import { ArrowLeftRight, Copy, Download, Plus, Search, Upload, Wand2, X } from "lucide-react";
import { formatar, traduzir } from "../formatador.js";
import { AGULHAS, TERMOS } from "../receitas.js";
import { baixar, CHAVES, copiar, dinheiro, novoId, num } from "../loja.js";
import { calcular } from "../preco.js";
import { Campo, juntar } from "../ui.jsx";

const ABAS = [["ferramentas", "Preço"], ["siglas", "Siglas BR e EUA"], ["agulhas", "Agulhas"], ["backup", "Backup"]];

/* ---------- preço ---------- */

const PRECO_PADRAO = {
  exemplo: true, projeto: "", horas: "3", valorHora: "15", margem: "30",
  fios: [{ id: "a", nome: "Fio principal", preco: "18", gramas: "100", usadas: "60" }],
  extras: [{ id: "b", nome: "Olhos com trava", valor: "1,50" }, { id: "c", nome: "Enchimento", valor: "2" }, { id: "d", nome: "Etiqueta e embalagem", valor: "2,50" }],
};
const horasTexto = (seg) => (seg / 3600).toFixed(2).replace(".", ",").replace(/,?0+$/, "") || "0";

function Preco({ preco, setPreco, receitas, cron, fios: estoque, avisar }) {
  const p = { ...PRECO_PADRAO, ...preco };
  const projetos = receitas.filter((r) => cron.segundos(r.id) >= 36);
  const doRelogio = p.projeto && projetos.find((r) => r.id === p.projeto);
  const horas = p.horas ?? (doRelogio ? horasTexto(cron.segundos(p.projeto)) : "");
  const c = calcular({ ...p, horas });
  const muda = (campo) => (e) => { const v = e.target.value; setPreco((x) => ({ ...PRECO_PADRAO, ...x, exemplo: false, [campo]: v })); };
  const lista = (campo, f) => setPreco((x) => { const t = { ...PRECO_PADRAO, ...x }; return { ...t, exemplo: false, [campo]: f(t[campo]) }; });
  const item = (campo, id, k) => (e) => { const v = e.target.value; lista(campo, (l) => l.map((i) => (i.id === id ? { ...i, [k]: v } : i))); };
  const tirar = (campo, id) => lista(campo, (l) => l.filter((i) => i.id !== id));
  const partes = [["Fio", c.custoFios, "bg-salvia"], ["Trabalho", c.trabalho, "bg-lavanda"], ["Extras", c.custoExtras, "bg-mostarda"], ["Lucro", c.lucro, "bg-rosa"]];
  const resumo = `${doRelogio ? doRelogio.nome + "\n" : ""}${partes.map(([n, v]) => `${n}: ${dinheiro(v)}`).join("\n")}\nPreço sugerido: ${dinheiro(c.preco)}`;
  const botaoTirar = (campo, id, nome) => <button type="button" aria-label={`Tirar ${nome}`} className="grid size-11 flex-none place-items-center self-end rounded-xl text-noite-suave hover:bg-linho hover:text-rosa-forte" onClick={() => tirar(campo, id)}><X size={18} /></button>;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
      <div className="grid gap-5">
        {p.exemplo && <p className="rounded-2xl bg-mostarda-claro px-4 py-3">Os valores abaixo são um exemplo. Troque pelos seus.</p>}
        <section className="retalho p-4 sm:p-6">
          <h2 className="text-xl">Fios usados</h2>
          <div className="mt-3 grid gap-4">
            {p.fios.map((f) => (
              <div key={f.id} className="grid grid-cols-3 gap-2 border-b-2 border-dashed border-trama pb-4 last:border-0 last:pb-0">
                <div className="col-span-3 flex gap-1"><Campo id={"fn" + f.id} rotulo="Fio" className="flex-1"><input id={"fn" + f.id} className="campo" value={f.nome} onChange={item("fios", f.id, "nome")} /></Campo>{botaoTirar("fios", f.id, f.nome)}</div>
                <Campo id={"fp" + f.id} rotulo="Preço (R$)"><input id={"fp" + f.id} className="campo" inputMode="decimal" value={f.preco} onChange={item("fios", f.id, "preco")} /></Campo>
                <Campo id={"fg" + f.id} rotulo="Peso (g)"><input id={"fg" + f.id} className="campo" inputMode="decimal" value={f.gramas} onChange={item("fios", f.id, "gramas")} /></Campo>
                <Campo id={"fu" + f.id} rotulo="Usou (g)"><input id={"fu" + f.id} className="campo" inputMode="decimal" value={f.usadas} onChange={item("fios", f.id, "usadas")} /></Campo>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="botao" onClick={() => lista("fios", (l) => [...l, { id: novoId(), nome: "", preco: "", gramas: "100", usadas: "" }])}><Plus size={18} />Outro fio</button>
            {estoque.length > 0 && <select id="puxar-fio" aria-label="Puxar fio do armarinho" className="campo !w-auto max-w-full flex-1" value="" onChange={(e) => { const s = estoque.find((x) => x.id === e.target.value); if (s) lista("fios", (l) => [...l, { id: novoId(), nome: `${s.marca} ${s.cor}`, preco: s.preco, gramas: s.gramas, usadas: "" }]); }}><option value="">Puxar do armarinho</option>{estoque.map((s) => <option key={s.id} value={s.id}>{s.marca} {s.cor}</option>)}</select>}
          </div>
        </section>
        <section className="retalho p-4 sm:p-6">
          <h2 className="text-xl">Seu tempo</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Campo id="projeto" rotulo="Puxar do cronômetro" className="col-span-2">
              <select id="projeto" className="campo" value={doRelogio ? p.projeto : ""} disabled={!projetos.length} onChange={(e) => { const v = e.target.value; setPreco((x) => ({ ...PRECO_PADRAO, ...x, exemplo: false, projeto: v, horas: v ? null : horas })); }}>
                <option value="">{projetos.length ? "Digitar as horas" : "Nenhuma peça cronometrada ainda"}</option>{projetos.map((r) => <option key={r.id} value={r.id}>{r.nome}, {horasTexto(cron.segundos(r.id))} h</option>)}
              </select></Campo>
            <Campo id="horas" rotulo="Horas" dica="1h30 = 1,5"><input id="horas" className="campo" inputMode="decimal" value={horas} onChange={(e) => { const v = e.target.value; setPreco((x) => ({ ...PRECO_PADRAO, ...x, exemplo: false, horas: v, projeto: "" })); }} /></Campo>
            <Campo id="valor-hora" rotulo="Valor da sua hora (R$)"><input id="valor-hora" className="campo" inputMode="decimal" value={p.valorHora} onChange={muda("valorHora")} /></Campo>
          </div>
        </section>
        <section className="retalho p-4 sm:p-6">
          <h2 className="text-xl">Extras</h2>
          <div className="mt-3 grid gap-2">{p.extras.map((x) => (
            <div key={x.id} className="flex gap-2"><input id={"en" + x.id} aria-label="Nome do extra" className="campo flex-1" placeholder="Ex.: botões" value={x.nome} onChange={item("extras", x.id, "nome")} /><input id={"ev" + x.id} aria-label={`Valor de ${x.nome || "extra"} em reais`} className="campo !w-24 flex-none" inputMode="decimal" placeholder="R$" value={x.valor} onChange={item("extras", x.id, "valor")} />{botaoTirar("extras", x.id, x.nome || "extra")}</div>))}</div>
          <button type="button" className="botao mt-3" onClick={() => lista("extras", (l) => [...l, { id: novoId(), nome: "", valor: "" }])}><Plus size={18} />Outro extra</button>
        </section>
      </div>
      <section className="order-first rounded-[22px] bg-noite p-5 text-white sm:p-7 lg:sticky lg:top-20 lg:order-none" aria-live="polite">
        <h2 className="text-xl">Preço sugerido</h2>
        <p className="mt-1 text-5xl leading-tight font-extrabold break-words tabular-nums">{dinheiro(c.preco)}</p>
        <div className="mt-4 flex h-5 overflow-hidden rounded-full bg-white/15">{c.preco > 0 && partes.map(([n, v, cor]) => <span key={n} className={cor} style={{ width: `${(v / c.preco) * 100}%` }} />)}</div>
        <dl className="mt-4 grid gap-2">{partes.map(([n, v, cor]) => <div key={n} className="flex items-center gap-3"><span className={juntar("size-4 rounded", cor)} /><dt className="flex-1">{n}</dt><dd className="font-bold tabular-nums">{dinheiro(v)}</dd></div>)}</dl>
        <div className="mt-5"><label htmlFor="margem" className="flex justify-between font-bold"><span>Lucro sobre o custo</span><span>{num(p.margem)}%</span></label><input id="margem" type="range" min="0" max="200" step="5" value={num(p.margem)} onChange={muda("margem")} className="mt-2 h-8 w-full accent-rosa" /></div>
        <button type="button" className="botao mt-3 w-full !border-0" onClick={async () => avisar((await copiar(resumo)) ? "Resumo copiado." : "Não consegui copiar.")}><Copy size={18} />Copiar resumo</button>
      </section>
    </div>
  );
}

/* ---------- siglas ---------- */

function Siglas({ novaReceita, avisar }) {
  const [busca, setBusca] = useState("");
  const [sentido, setSentido] = useState("en-br");
  const [texto, setTexto] = useState("Rnd 1: 6 sc in MR (6)\nRnd 2: 6 inc (12)\nRnd 3: (sc, inc) x 6 (18)");
  const saida = traduzir(texto, sentido);
  const alvo = busca.trim().toLowerCase();
  const lista = TERMOS.filter((t) => !alvo || t.slice(0, 4).some((x) => x.toLowerCase().includes(alvo)));
  const enBr = sentido === "en-br";
  return (
    <div className="grid gap-6">
      <section className="grid overflow-hidden rounded-[22px] md:grid-cols-2">
        <div className="bg-lavanda-claro p-4 sm:p-6"><div className="flex min-h-12 items-center justify-between gap-2"><label htmlFor="traduzir" className="font-titulo text-xl">{enBr ? "Receita em inglês (EUA)" : "Receita em português"}</label>
          <button type="button" className="botao !px-3" aria-label="Inverter os idiomas" onClick={() => { setTexto(saida); setSentido(enBr ? "br-en" : "en-br"); }}><ArrowLeftRight size={19} /></button></div>
          <textarea id="traduzir" className="campo mt-2" rows={6} spellCheck={false} value={texto} onChange={(e) => setTexto(e.target.value)} /></div>
        <div className="bg-lavanda-forte p-4 text-white sm:p-6"><h2 className="flex min-h-12 items-center text-xl">{enBr ? "Em português" : "Em inglês (EUA)"}</h2>
          <p className="mt-2 min-h-32 text-[17px] break-words whitespace-pre-wrap">{saida}</p>
          <div className="mt-3 flex flex-wrap gap-2"><button type="button" className="botao !border-0" onClick={async () => avisar((await copiar(saida)) ? "Tradução copiada." : "Não consegui copiar.")}><Copy size={18} />Copiar</button>
            {enBr && <button type="button" className="botao !border-0" disabled={!texto.trim()} onClick={() => novaReceita({ texto: formatar(saida).texto })}><Wand2 size={18} />Virar receita</button>}</div></div>
      </section>
      <section>
        <h2 className="text-2xl">Dicionário</h2>
        <p className="mt-1">Atenção com receitas do Reino Unido: lá, “dc” é o nosso pb e “tr” é o nosso pa.</p>
        <div className="relative mt-3"><Search size={20} className="absolute top-3.5 left-4 text-noite-suave" /><input id="busca-sigla" type="search" aria-label="Buscar sigla" className="campo !pl-11" placeholder="Buscar: sc, ponto alto, inc" value={busca} onChange={(e) => setBusca(e.target.value)} /></div>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">{lista.map(([en, nomeEn, br, nomeBr, como]) => (
          <li key={en} className="retalho p-4"><div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3"><div><b className="text-xl font-extrabold text-lavanda-forte">{en}</b><p className="text-sm">{nomeEn}</p></div><span aria-hidden="true" className="text-xl">=</span><div><b className="text-xl font-extrabold text-rosa-forte">{br}</b><p className="text-sm">{nomeBr}</p></div></div><p className="mt-2 border-t border-dashed border-trama pt-2 text-noite-suave">{como}</p></li>))}</ul>
        {!lista.length && <p className="mt-6 text-center">Nenhuma sigla com “{busca}”.</p>}
      </section>
    </div>
  );
}

function Agulhas() {
  return (
    <section className="retalho overflow-hidden">
      <table className="w-full text-left"><thead className="bg-salvia-claro text-salvia-forte"><tr><th className="p-3 sm:px-5">Brasil</th><th className="p-3">EUA</th><th className="p-3">Bom para</th></tr></thead>
        <tbody>{AGULHAS.map(([mm, letra, uso]) => <tr key={mm} className="border-t border-dashed border-trama"><td className="p-3 whitespace-nowrap sm:px-5"><span className="flex items-center gap-3"><span aria-hidden="true" className="hidden w-24 sm:block"><span className="block rounded-full bg-salvia" style={{ height: num(mm) * 2 }} /></span><b>{mm} mm</b></span></td><td className="p-3 font-bold text-lavanda-forte">{letra}</td><td className="p-3">{uso}</td></tr>)}</tbody></table>
      <p className="border-t border-dashed border-trama p-4 text-noite-suave sm:px-5">A letra muda um pouco entre marcas. Na dúvida, siga o tamanho em milímetros.</p>
    </section>
  );
}

function Backup({ avisar, restaurarTudo }) {
  const arquivo = useRef(null);
  const [pendente, setPendente] = useState(null);
  const dados = () => {
    const d = { app: "fiozary", versao: 1 };
    for (const k of CHAVES) { try { d[k] = JSON.parse(localStorage.getItem("fiozary." + k)); } catch { /* sem armazenamento */ } }
    return JSON.stringify(d);
  };
  const abrir = async (e) => {
    const a = e.target.files[0]; e.target.value = "";
    if (!a) return;
    try {
      const d = JSON.parse(await a.text());
      if (d.app !== "fiozary" || !Array.isArray(d.receitas ?? []) || !Array.isArray(d.fios ?? [])) throw 0;
      setPendente(d);
    } catch { avisar("Esse arquivo não é um backup do Fiozary."); }
  };
  const restaurar = () => { restaurarTudo(pendente); setPendente(null); avisar("Backup restaurado."); };
  return (
    <section className="retalho max-w-2xl p-5 sm:p-7">
      <h2 className="text-2xl">Guarde uma cópia</h2>
      <p className="mt-2">Suas receitas, contadores e fios ficam salvos só neste navegador. Se você limpar os dados ou trocar de celular, eles não vão junto. O backup leva tudo em um arquivo.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="botao botao-principal" onClick={async () => avisar((await baixar("fiozary-backup.json", dados())) ? "Backup salvo." : "O arquivo não foi baixado.")}><Download size={18} />Salvar backup</button>
        <button type="button" className="botao" onClick={() => arquivo.current.click()}><Upload size={18} />Abrir backup</button><input ref={arquivo} id="abrir-backup" type="file" accept=".json,application/json" aria-label="Arquivo de backup" className="hidden" onChange={abrir} />
      </div>
      {pendente && <div className="mt-5 rounded-2xl bg-rosa-claro p-4"><p>O backup tem {(pendente.receitas || []).length} receitas autorais e {(pendente.fios || []).length} fios. Ele substitui o que está salvo aqui.</p><div className="mt-3 flex gap-2"><button type="button" className="botao botao-principal" onClick={restaurar}>Substituir</button><button type="button" className="botao" onClick={() => setPendente(null)}>Cancelar</button></div></div>}
    </section>
  );
}

export default function Ferramentas({ aba, ir, ...resto }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      <h1 className="text-3xl">Ferramentas</h1>
      <div className="rolagem mt-4 mb-6" role="group" aria-label="Ferramenta">{ABAS.map(([v, n]) => <button type="button" key={v} className="ficha" aria-pressed={aba === v} onClick={() => ir(v)}>{n}</button>)}</div>
      {aba === "ferramentas" && <Preco {...resto} />}{aba === "siglas" && <Siglas {...resto} />}{aba === "agulhas" && <Agulhas />}{aba === "backup" && <Backup {...resto} />}
    </div>
  );
}
