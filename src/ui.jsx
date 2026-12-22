import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import banner from "./assets/robin-bug.webp";

export const juntar = (...c) => c.filter(Boolean).join(" ");

export function Campo({ id, rotulo, dica, children, className }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="rotulo">{rotulo}</label>
      {children}
      {dica && <p className="mt-1 text-sm text-noite-suave">{dica}</p>}
    </div>
  );
}

/** Apagar pede dois toques: o primeiro só arma o botão. */
export function BotaoApagar({ aoApagar, rotulo = "Apagar", so_icone, className }) {
  const [armado, setArmado] = useState(false);
  useEffect(() => {
    if (!armado) return;
    const t = setTimeout(() => setArmado(false), 3500);
    return () => clearTimeout(t);
  }, [armado]);
  return (
    <button type="button" onClick={() => (armado ? aoApagar() : setArmado(true))} aria-label={armado ? `Confirmar: ${rotulo}` : rotulo}
      className={juntar("botao", armado ? "!border-rosa-forte !bg-rosa-forte !text-white" : "text-rosa-forte", so_icone && !armado && "!px-3", className)}>
      <Trash2 size={18} />{armado ? "Confirmar" : so_icone ? null : rotulo}
    </button>
  );
}

const NIVEL = { Iniciante: "bg-salvia-claro text-salvia-forte", "Intermediário": "bg-mostarda-claro text-mostarda-forte", "Avançado": "bg-rosa-claro text-rosa-forte" };
export const Nivel = ({ nivel }) => <span className={juntar("rounded-full px-3 py-0.5 text-sm font-bold", NIVEL[nivel])}>{nivel}</span>;

/** Texto técnico com as siglas em destaque. */
export function Pontos({ texto }) {
  return texto.split(/(?<![\p{L}])(AM|pbx|pb|mpa|pad|pa|corr|aum|dim|BLO|FLO)(?![\p{L}])/u).map((p, i) => (i % 2 ? <b key={i} className="font-extrabold">{p}</b> : p));
}

const U = "eusourobinbug";
const REDES = [["YouTube", "YT", "#ff0033", "https://www.youtube.com/@" + U], ["Instagram", "IG", "#d62976", "https://www.instagram.com/" + U], ["TikTok", "TT", "#111111", "https://www.tiktok.com/@" + U], ["Facebook", "FB", "#1877f2", "https://www.facebook.com/profile.php?id=61597163637330"], ["Kwai", "KW", "#c75f00", "https://www.kwai.com/@" + U], ["X", "X", "#000000", "https://x.com/" + U]];
const FORUNS = [["Reddit", "RD", "#d93a00", "https://www.reddit.com/user/" + U], ["GitHub", "GH", "#24292f", "https://github.com/" + U], ["TabNews", "TN", "#0e7a4a", "https://www.tabnews.com.br/" + U]];

function Links({ lista }) {
  return (
    <div className="grid grid-cols-2 gap-2 min-[400px]:grid-cols-3">
      {lista.map(([n, a, c, u]) => (
        <a key={n} href={u} target="_blank" rel="noopener" aria-label={`${n} @${U}`} className="flex min-h-12 min-w-0 items-center gap-2 rounded-2xl border border-trama bg-white px-2.5 text-sm font-bold hover:bg-linho">
          <i className="grid size-6 flex-none place-items-center rounded-lg text-[10px] font-extrabold text-white not-italic" style={{ background: c }}>{a}</i>
          <span className="truncate">{n}</span>
        </a>
      ))}
    </div>
  );
}

export function Canais() {
  return (
    <footer className="mx-auto mt-14 w-full max-w-6xl border-t-2 border-dashed border-trama px-4 pt-8 pb-6 sm:px-6">
      <div className="grid items-center gap-6 md:grid-cols-2">
        <div className="relative aspect-video overflow-hidden rounded-[22px] bg-[#05070c]">
          <img src={banner} alt="Robin Bug, personagem de capuz com rosto de LED sorrindo, segurando uma lupa diante do computador" className="h-full w-full object-cover object-[72%_50%]" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#03050aeb] to-transparent px-4 pt-10 pb-3 text-[#f2f5fb]">
            <b className="block font-titulo text-xl leading-tight font-normal">Robin <span className="text-[#ff6b7a]">Bug</span> — @eusourobinbug! 🎭🏹</b>
            <span className="text-sm text-[#b4c6e0]">Criado por Robin Bug</span>
          </div>
        </div>
        <div className="grid gap-3">
          <h2 className="text-lg">Redes</h2><Links lista={REDES} />
          <h2 className="mt-1 text-lg">Fóruns e comunidades</h2><Links lista={FORUNS} />
        </div>
      </div>
      <p className="mt-6 text-center text-sm text-noite-suave">Fiozary · por Robin Bug — @eusourobinbug</p>
    </footer>
  );
}
