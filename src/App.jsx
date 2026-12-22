import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Calculator, Home, NotebookPen, Package, Timer } from "lucide-react";
import icone from "./assets/icone.svg";
import { BIBLIOTECA } from "./receitas.js";
import { novoId, PROGRESSO_VAZIO, relogio, useCronometro, usePersistido, useSegundo } from "./loja.js";
import { Canais, juntar } from "./ui.jsx";
import Inicio from "./telas/Inicio.jsx";
import Receitas from "./telas/Receitas.jsx";
import Autorais from "./telas/Autorais.jsx";
import Pontos from "./telas/Pontos.jsx";
import Foto from "./telas/Foto.jsx";
import Editor, { RASCUNHO_VAZIO } from "./telas/Editor.jsx";
import Crochetar from "./telas/Crochetar.jsx";
import Armarinho from "./telas/Armarinho.jsx";
import Ferramentas from "./telas/Ferramentas.jsx";

const MENU = [["inicio", "Início", Home], ["receitas", "Receitas", BookOpen], ["autorais", "Autorais", NotebookPen], ["armarinho", "Armarinho", Package], ["ferramentas", "Ferramentas", Calculator]];
const ABAS = ["ferramentas", "siglas", "agulhas", "backup"];
const lerRota = () => decodeURIComponent(location.hash.slice(1)) || "inicio";

function useRota() {
  const [rota, setRota] = useState(lerRota);
  useEffect(() => {
    const mudou = () => setRota(lerRota());
    addEventListener("hashchange", mudou);
    return () => removeEventListener("hashchange", mudou);
  }, []);
  return [rota, useCallback((r) => { location.hash = r; setRota(r); }, [])];
}

function Pilula({ cron, nome, ir }) {
  useSegundo(true);
  return (
    <button type="button" onClick={() => ir("crochetar-" + cron.ativo.id)} aria-label={`Cronômetro de ${nome} ligado. Voltar para a receita.`}
      className="flex min-h-11 items-center gap-2 rounded-full bg-salvia-claro px-4 font-bold text-salvia-forte tabular-nums">
      <Timer size={18} />{relogio(cron.segundos(cron.ativo.id))}
    </button>
  );
}

export default function App() {
  const [rota, ir] = useRota();
  const [autorais, setAutorais] = usePersistido("receitas", []);
  const [progresso, setProgresso] = usePersistido("progresso", {});
  const [fios, setFios] = usePersistido("fios", []);
  const [rascunho, setRascunho] = usePersistido("rascunho", RASCUNHO_VAZIO);
  const [salvas, setSalvas] = usePersistido("salvas", []);
  const [preco, setPreco] = usePersistido("preco", null);
  const cron = useCronometro(progresso, setProgresso);

  const [aviso, setAviso] = useState(null);
  const relogioAviso = useRef();
  const avisar = useCallback((texto, desfazer) => {
    clearTimeout(relogioAviso.current);
    setAviso({ texto, desfazer });
    relogioAviso.current = setTimeout(() => setAviso(null), desfazer ? 6000 : 3500);
  }, []);
  useEffect(() => {
    const cheio = () => avisar("Não consegui salvar: a memória do navegador está cheia ou bloqueada. Faça um backup em Ferramentas ou apague fotos.");
    addEventListener("fiozary:sem-espaco", cheio);
    return () => removeEventListener("fiozary:sem-espaco", cheio);
  }, [avisar]);

  const receitas = useMemo(() => [...autorais.map((r) => ({ ...r, autoral: true })), ...BIBLIOTECA], [autorais]);
  const achar = (id) => receitas.find((r) => r.id === id);
  const mudarProgresso = useCallback((id, f) => setProgresso((p) => {
    const atual = { ...PROGRESSO_VAZIO, ...p[id] };
    return { ...p, [id]: { ...atual, ...f(atual), em: Date.now() } };
  }), [setProgresso]);

  const acoes = {
    ir, avisar,
    novaReceita(dados = {}) {
      const temRascunho = rascunho.texto.trim() || rascunho.nome.trim();
      if (dados.texto || !temRascunho || rascunho.id) {
        const anterior = rascunho;
        setRascunho({ ...RASCUNHO_VAZIO, ...dados });
        if (temRascunho && dados.texto) avisar("Comecei uma receita nova.", () => setRascunho(anterior));
      }
      ir("editor");
    },
    editar(r) { setRascunho({ ...RASCUNHO_VAZIO, ...r }); ir("editor"); },
    copiarReceita(r) {
      const { autoral, capa, tempo, tipo, ...dados } = r; // o crédito da fonte acompanha a cópia
      setRascunho({ ...RASCUNHO_VAZIO, categoria: tipo === "amigurumi" ? "amigurumi" : tipo === "squares" ? "squares" : ["roupas", "acessorios", "praia", "bebe"].includes(tipo) ? "vestuario" : "decoracao", ...dados, id: null, nome: `${r.nome} (minha versão)`, manual: true });
      ir("editor");
    },
    salvar(dados) {
      const { duvidas, pontos, ...limpa } = dados;
      const id = dados.id || novoId();
      const pronta = { ...limpa, id, criada: dados.criada || Date.now() };
      setAutorais((l) => (l.some((r) => r.id === id) ? l.map((r) => (r.id === id ? pronta : r)) : [pronta, ...l]));
      setRascunho(RASCUNHO_VAZIO);
      avisar("Receita salva nas suas autorais.");
      ir("autorais");
    },
    apagar(id) {
      const guardada = autorais.find((r) => r.id === id);
      cron.parar(id);
      setAutorais((l) => l.filter((r) => r.id !== id));
      if (rascunho.id === id) setRascunho(RASCUNHO_VAZIO);
      avisar("Receita apagada.", () => setAutorais((l) => [guardada, ...l]));
    },
    restaurarTudo(d) {
      if (cron.ativo) cron.descartar(cron.ativo.id);
      setAutorais(d.receitas || []); setProgresso(d.progresso || {}); setFios(d.fios || []);
      setRascunho({ ...RASCUNHO_VAZIO, ...d.rascunho }); setPreco(d.preco || null); setSalvas(Array.isArray(d.salvas) ? d.salvas : []);
    },
    precificar(id) { setPreco((p) => ({ ...(p || {}), projeto: id, horas: null })); ir("ferramentas"); },
  };

  const pedida = rota.startsWith("crochetar-") ? rota.slice(10) : null;
  const aberta = pedida && achar(pedida), id = aberta?.id;
  const tela = aberta ? "crochetar" : ABAS.includes(rota) ? "ferramentas" : ["editor", "foto", "pontos"].includes(rota) || MENU.some(([r]) => r === rota) ? rota : "inicio";
  const menu = ["editor", "foto"].includes(tela) ? "autorais" : tela === "pontos" ? "receitas" : tela;
  useEffect(() => { scrollTo(0, 0); }, [rota]);

  const comum = { receitas, autorais, progresso, cron, fios, salvas, setSalvas, ...acoes };
  return (
    <>
      {tela === "crochetar" ? (
        <Crochetar key={id} receita={aberta} prog={{ ...PROGRESSO_VAZIO, ...progresso[id] }} mudar={(f) => mudarProgresso(id, f)} cron={cron} {...acoes} />
      ) : (
        <div className="flex min-h-full flex-col pb-20 md:pb-0">
          <header className="sticky top-0 z-30 border-b border-trama bg-creme/95 backdrop-blur">
            <div className="mx-auto flex min-h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
              <a href="#inicio" className="flex items-center gap-2.5 font-titulo text-2xl"><img src={icone} alt="" className="size-10" />Fiozary</a>
              <nav className="ml-4 hidden flex-1 gap-1 md:flex" aria-label="Principal">
                {MENU.map(([r, n]) => (
                  <a key={r} href={"#" + r} aria-current={menu === r ? "page" : undefined}
                    className={juntar("grid min-h-11 place-items-center rounded-xl px-3 font-bold", menu === r ? "bg-rosa-claro text-rosa-forte" : "hover:bg-linho")}>{n}</a>
                ))}
              </nav>
              <div className="ml-auto flex items-center gap-2">
                {cron.ativo && <Pilula cron={cron} nome={achar(cron.ativo.id)?.nome} ir={ir} />}
              </div>
            </div>
          </header>
          <main className="flex-1">
            {tela === "inicio" && <Inicio {...comum} />}
            {tela === "receitas" && <Receitas {...comum} />}
            {tela === "autorais" && <Autorais {...comum} rascunho={rascunho} />}
            {tela === "editor" && <Editor r={rascunho} setR={setRascunho} fios={fios} {...acoes} />}
            {tela === "pontos" && <Pontos ir={ir} />}
            {tela === "foto" && <Foto {...acoes} />}
            {tela === "armarinho" && <Armarinho fios={fios} setFios={setFios} avisar={avisar} />}
            {tela === "ferramentas" && <Ferramentas {...comum} aba={rota} preco={preco} setPreco={setPreco} />}
          </main>
          {(tela === "inicio" || tela === "ferramentas") && <Canais />}
          <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-trama bg-white pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="Principal">
            {MENU.map(([r, n, Icone]) => (
              <a key={r} href={"#" + r} aria-current={menu === r ? "page" : undefined}
                className={juntar("flex min-h-16 flex-col items-center justify-center gap-0.5 text-[12px] font-bold tracking-tight", menu === r ? "text-rosa-forte" : "text-noite-suave")}>
                <span className={juntar("rounded-full px-4 py-1", menu === r && "bg-rosa-claro")}><Icone size={22} /></span>{n}
              </a>
            ))}
          </nav>
        </div>
      )}
      <div role="status" className={juntar("pointer-events-none fixed inset-x-4 z-50 flex justify-center", tela === "crochetar" ? "top-32 sm:top-20" : "bottom-24 md:bottom-8")}>
        {aviso && (
          <div className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-noite py-3 pr-3 pl-5 font-semibold text-white shadow-lg">
            <span className="pr-2">{aviso.texto}</span>
            {aviso.desfazer && <button type="button" onClick={() => { aviso.desfazer(); setAviso(null); }} className="min-h-10 rounded-xl bg-mostarda px-3 font-bold text-noite">Desfazer</button>}
          </div>
        )}
      </div>
    </>
  );
}
