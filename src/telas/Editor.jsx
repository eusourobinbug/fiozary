import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, Camera, CheckCircle2, CornerDownLeft, Delete, Plus, RotateCcw, Save, Wand2, X } from "lucide-react";
import { formatar, lerReceita, materiaisAutomaticos } from "../formatador.js";
import { CATEGORIAS, NIVEIS, RASCUNHO_EXEMPLO } from "../receitas.js";
import { reduzirFoto } from "../loja.js";
import { Capa } from "../desenhos.jsx";
import { BotaoApagar, Campo, juntar, Pontos } from "../ui.jsx";
import { Compartilhar } from "./Compartilhar.jsx";
import Desenho from "./Desenho.jsx";

export const RASCUNHO_VAZIO = { id: null, nome: "", nivel: "Iniciante", categoria: "amigurumi", fio: "", agulha: "", foto: "", texto: "", materiais: [], manual: false };

const PONTOS = [["AM", "rosa"], ["corr", "mostarda"], ["pbx", "salvia"], ["pb", "salvia"], ["mpa", "salvia"], ["pa", "salvia"], ["pad", "salvia"], ["aum", "rosa"], ["dim", "rosa"], ["BLO", "lavanda"], ["FLO", "lavanda"]];
const COR = { rosa: "border-rosa bg-rosa-claro text-rosa-forte", salvia: "border-salvia bg-salvia-claro text-salvia-forte", mostarda: "border-mostarda bg-mostarda-claro text-mostarda-forte", lavanda: "border-lavanda bg-lavanda-claro text-lavanda-forte" };
const NEUTRA = "border-trama bg-white";

export function Blocos({ texto }) {
  return lerReceita(texto).blocos.map((b, i) =>
    b.tipo === "parte" ? <h3 key={i} className="mt-4 mb-1 text-xl first:mt-0">{b.texto}</h3>
    : b.tipo === "nota" ? <p key={i} className="my-2 text-noite-suave">{b.texto}</p>
    : <p key={i} className="border-b border-dashed border-trama py-1.5"><b className="text-rosa-forte">Carr. {b.de}{b.ate > b.de && `-${b.ate}`}:</b> <Pontos texto={b.texto} />{b.total && <span className="font-bold text-salvia-forte"> ({b.total})</span>}</p>);
}

export default function Editor({ r, setR, fios, ir, salvar, avisar }) {
  const area = useRef(null);
  const cursor = useRef(null);
  const [desfazer, setDesfazer] = useState(null); // { texto, avisos }
  const [material, setMaterial] = useState("");
  const [erro, setErro] = useState("");
  const muda = (campo) => (e) => { const v = e.target.value; setR((x) => ({ ...x, [campo]: v })); if (campo === "nome") setErro(""); };
  const escrever = (texto) => { setDesfazer(null); setR((x) => ({ ...x, texto })); };

  const pronta = useMemo(() => formatar(r.texto), [r.texto]);
  const falta = pronta.texto !== r.texto.trim();
  const avisos = desfazer ? desfazer.avisos : pronta.avisos;
  const materiais = r.manual ? r.materiais : materiaisAutomaticos({ ...r, texto: pronta.texto, agulha: r.agulha || pronta.agulha });

  useLayoutEffect(() => {
    if (cursor.current == null || !area.current) return;
    area.current.setSelectionRange(...cursor.current);
    cursor.current = null;
  }, [r.texto]);

  /** Insere no lugar do cursor sem abrir o teclado do celular. */
  const inserir = (tecla) => {
    const el = area.current, t = r.texto;
    const a = Math.min(el.selectionStart, t.length), b = Math.min(el.selectionEnd, t.length), antes = t.slice(0, a);
    let novo;
    if (tecla === "grupo") {
      const dentro = t.slice(a, b), esp = antes && !/\s$/.test(antes) ? " " : "";
      novo = `${esp}[${dentro}] x6`;
      cursor.current = dentro ? [a + novo.length, a + novo.length] : [a + esp.length + 1, a + esp.length + 1];
    } else if (tecla === "apagar") {
      const de = a === b ? Math.max(0, a - 1) : a;
      cursor.current = [de, de];
      return escrever(t.slice(0, de) + t.slice(b));
    } else if (tecla === "carr") {
      const nums = [...antes.slice(antes.lastIndexOf("#") + 1).matchAll(/Carr\. (?:\d+-)?(\d+)/g)];
      novo = `${antes && !antes.endsWith("\n") ? "\n" : ""}Carr. ${nums.length ? +nums.at(-1)[1] + 1 : 1}: `;
    } else if (/^\d$/.test(tecla)) novo = (/[\p{L},:]$/u.test(antes) ? " " : "") + tecla;
    else if (tecla === "no AM" || /^\p{L}/u.test(tecla)) novo = (antes && !/[\s[(]$/.test(antes) ? " " : "") + tecla;
    else novo = tecla;
    cursor.current ??= [a + novo.length, a + novo.length];
    escrever(antes + novo + t.slice(b));
  };
  const tecla = (rotulo, valor, cor, nome) => (
    <button type="button" key={valor} aria-label={nome} onPointerDown={(e) => e.preventDefault()} onClick={() => inserir(valor)} className={juntar("tecla", cor)}>{rotulo}</button>
  );

  const aplicar = () => {
    setDesfazer({ texto: r.texto, avisos: pronta.avisos });
    setR((x) => ({ ...x, texto: pronta.texto, agulha: x.agulha || pronta.agulha || "" }));
  };
  const foto = async (e) => {
    const arq = e.target.files[0];
    e.target.value = "";
    if (!arq) return;
    try { const f = await reduzirFoto(arq); setR((x) => ({ ...x, foto: f })); }
    catch { avisar("Não consegui abrir essa imagem. Tente uma foto JPG ou PNG."); }
  };
  const guardar = () => {
    if (!r.nome.trim()) { setErro("Dê um nome para a peça antes de salvar."); document.getElementById("nome-peca").focus(); return; }
    if (!r.texto.trim()) { setErro("Escreva a receita antes de salvar."); area.current.focus(); return; }
    const texto = lerReceita(r.texto).passos.length ? r.texto.trim() : pronta.texto;
    salvar({ ...r, nome: r.nome.trim(), texto, agulha: r.agulha || pronta.agulha || "", materiais });
  };
  const desenhada = { nome: r.nome, fio: r.fio, categoria: r.categoria };
  const mudaLista = (lista) => setR((x) => ({ ...x, materiais: lista, manual: true }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => ir("autorais")} aria-label="Voltar" className="grid size-11 flex-none place-items-center rounded-full hover:bg-linho"><ArrowLeft /></button>
        <h1 className="text-3xl">{r.id ? "Editar receita" : "Nova receita"}</h1>
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1.15fr_1fr]">
        <section className="retalho p-4 sm:p-6">
          <Campo id="nome-peca" rotulo="Nome da peça"><input id="nome-peca" className="campo" placeholder="Ex.: Ursinho Caramelo" value={r.nome} onChange={muda("nome")} /></Campo>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-2">
            <label htmlFor="texto-receita" className="rotulo">Receita</label>
            {!r.texto && <button type="button" className="min-h-11 font-bold text-rosa-forte underline underline-offset-4" onClick={() => escrever(RASCUNHO_EXEMPLO)}>Usar um exemplo</button>}
            {!r.texto && <a href="#foto" className="grid min-h-11 place-items-center font-bold text-rosa-forte underline underline-offset-4">Começar por uma foto</a>}
          </div>
          <div className="rounded-2xl border-[1.5px] border-trama focus-within:border-lavanda-forte">
            <div className="grid gap-1.5 rounded-t-2xl bg-linho p-2" role="group" aria-label="Teclado rápido de pontos">
              <div className="flex flex-wrap gap-1.5">
                {PONTOS.map(([p, c]) => tecla(p, p, COR[c]))}
                {tecla("[ ... ] x6", "grupo", COR.lavanda, "Repetição entre colchetes")}
              </div>
              <div className="rolagem !gap-1.5 sm:flex-wrap">
                {tecla(<span className="flex items-center gap-1"><Plus size={16} />Carr.</span>, "carr", "border-noite bg-noite text-white", "Próxima carreira")}
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => tecla(n, String(n), NEUTRA))}
                {tecla(",", ", ", NEUTRA, "Vírgula")}{tecla("(", " (", NEUTRA)}{tecla(")", ")", NEUTRA)}
                {tecla(<CornerDownLeft size={18} />, "\n", NEUTRA, "Nova linha")}{tecla(<Delete size={19} />, "apagar", NEUTRA, "Apagar")}
              </div>
            </div>
            <textarea id="texto-receita" ref={area} value={r.texto} onChange={(e) => escrever(e.target.value)} spellCheck={false} rows={11}
              placeholder="Escreva do seu jeito. Ex.: faz um anel mágico com 6 pontos baixos depois aumenta em todos na carreira 2"
              className="block w-full resize-y rounded-b-2xl bg-white p-4 text-[17px] leading-relaxed focus:outline-none" />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="botao botao-principal !min-h-14 flex-1 text-lg" disabled={!r.texto.trim() || !falta} onClick={aplicar}><Wand2 size={21} />{r.texto.trim() && !falta ? "Já está formatada" : "Formatar receita"}</button>
            {desfazer && <button type="button" className="botao !min-h-14" onClick={() => { setR((x) => ({ ...x, texto: desfazer.texto })); setDesfazer(null); }}><RotateCcw size={18} />Desfazer</button>}
          </div>
        </section>

        <section className="retalho p-4 sm:p-6" aria-live="polite">
          <h2 className="text-2xl">Como vai ficar</h2>
          {avisos.length > 0 && (
            <ul className="mt-3 grid gap-2 rounded-2xl bg-mostarda-claro p-4">{avisos.map((a) => <li key={a} className="flex gap-2.5"><AlertTriangle size={19} className="mt-0.5 flex-none text-mostarda-forte" />{a}</li>)}</ul>
          )}
          {pronta.carreiras > 0 && !avisos.length && <p className="mt-2 flex items-center gap-2 font-bold text-salvia-forte"><CheckCircle2 size={19} />{pronta.carreiras} {pronta.carreiras === 1 ? "carreira, sem erro de conta" : "carreiras, sem erro de conta"}</p>}
          {r.duvidas?.length > 0 && <div className="mt-3 rounded-2xl bg-lavanda-claro p-4"><b>Sugestão feita pela foto. Confira:</b><ul className="mt-1 list-disc pl-5">{r.duvidas.map((d) => <li key={d}>{d}</li>)}</ul>{r.pontos?.length > 0 && <p className="mt-2">Pontos usados: {r.pontos.join(", ")}.</p>}</div>}
          {pronta.carreiras > 0 && <div className="mt-4 rounded-2xl bg-linho p-3"><Desenho receita={{ ...desenhada, texto: pronta.texto }} feitas={1e6} previa className="h-72" /></div>}
          <div className="mt-3 break-words">{pronta.texto ? <Blocos texto={pronta.texto} /> : <p className="text-noite-suave">Conforme você escreve, a receita técnica aparece aqui, com o total de pontos de cada carreira.</p>}</div>
        </section>
      </div>

      <section className="retalho mt-5 grid gap-5 p-4 sm:p-6 md:grid-cols-[15rem_1fr]">
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-2xl"><Capa receita={r} /></div>
          <label className="botao mt-3 w-full cursor-pointer focus-within:outline-3 focus-within:outline-lavanda-forte"><Camera size={18} />{r.foto ? "Trocar foto" : "Adicionar foto"}<input id="foto" type="file" accept="image/*" className="sr-only" onChange={foto} /></label>
          {r.foto && <button type="button" className="mt-1 min-h-11 w-full font-bold text-rosa-forte" onClick={() => setR((x) => ({ ...x, foto: "" }))}>Tirar foto</button>}
        </div>
        <div className="grid content-start gap-4 sm:grid-cols-2">
          <Campo id="nivel" rotulo="Dificuldade"><select id="nivel" className="campo" value={r.nivel} onChange={muda("nivel")}>{NIVEIS.map((n) => <option key={n}>{n}</option>)}</select></Campo>
          <Campo id="categoria" rotulo="Categoria"><select id="categoria" className="campo" value={r.categoria} onChange={muda("categoria")}>{CATEGORIAS.slice(1, -1).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></Campo>
          <Campo id="fio" rotulo="Fio ou marca"><input id="fio" className="campo" list="meus-fios" placeholder="Ex.: algodão tex 492 rosa" value={r.fio} onChange={muda("fio")} />
            <datalist id="meus-fios">{fios.map((f) => <option key={f.id} value={[f.marca, f.cor, f.tex && "tex " + f.tex].filter(Boolean).join(" ")} />)}</datalist></Campo>
          <Campo id="agulha" rotulo="Agulha (mm)"><input id="agulha" className="campo" inputMode="decimal" placeholder={pronta.agulha ? pronta.agulha.replace(".", ",") : "Ex.: 2,5"} value={r.agulha} onChange={muda("agulha")} /></Campo>
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between"><h3 className="text-lg">Materiais</h3>
              {r.manual ? <button type="button" className="min-h-11 font-bold text-rosa-forte" onClick={() => setR((x) => ({ ...x, manual: false }))}>Voltar para a lista automática</button> : <span className="text-sm text-noite-suave">Lista automática</span>}</div>
            <ul className="mt-1 flex flex-wrap gap-2">
              {materiais.map((m, i) => <li key={m + i} className="flex items-center rounded-2xl bg-linho pl-3.5"><span className="py-1.5">{m}</span>
                <button type="button" aria-label={`Tirar ${m}`} className="grid size-10 flex-none place-items-center text-noite-suave hover:text-rosa-forte" onClick={() => mudaLista(materiais.filter((_, k) => k !== i))}><X size={16} /></button></li>)}
            </ul>
            <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (material.trim()) { mudaLista([...materiais, material.trim()]); setMaterial(""); } }}>
              <input id="novo-material" aria-label="Novo material" className="campo" placeholder="Adicionar material" value={material} onChange={(e) => setMaterial(e.target.value)} /><button className="botao" aria-label="Adicionar material"><Plus size={20} /></button>
            </form>
          </div>
        </div>
      </section>

      {erro && <p role="alert" className="mt-4 rounded-2xl bg-rosa-claro p-4 font-bold text-rosa-forte">{erro}</p>}
      <div className="mt-5 flex flex-wrap gap-2 sm:justify-end">
        <BotaoApagar rotulo={r.id ? "Descartar mudanças" : "Descartar"} aoApagar={() => { setR(RASCUNHO_VAZIO); ir("autorais"); }} />
        {pronta.carreiras > 0 && <Compartilhar receita={{ ...r, nome: r.nome || "Minha receita", texto: pronta.texto, materiais }} />}
        <button type="button" className="botao botao-principal flex-1 sm:flex-none" onClick={guardar}><Save size={18} />Salvar receita</button>
      </div>
    </div>
  );
}
