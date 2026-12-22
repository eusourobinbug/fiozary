import { memo } from "react";

const C = { rosa: "#E07A5F", salvia: "#81B29A", mostarda: "#F2CC8F", lavanda: "#B8A9C9", noite: "#3D405B", creme: "#FDFBF7" };
export const PALETAS = [
  [C.mostarda, C.rosa, C.salvia, C.lavanda, C.creme],
  [C.rosa, C.creme, C.lavanda, C.noite, C.creme],
  [C.creme, C.salvia, C.mostarda, C.rosa, C.creme],
  [C.lavanda, C.mostarda, C.noite, C.salvia, C.creme],
  [C.noite, C.rosa, C.mostarda, C.lavanda, C.creme],
  [C.salvia, C.creme, C.rosa, C.mostarda, C.creme],
];

const f = (n) => +n.toFixed(2);
/** Um grupinho de 3 pontos altos, na volta r, posição i, virado para cima. */
function grupo(r, i, u) {
  const cx = (2 * i + 1 - r) * u, base = r === 1 ? -0.34 * u : -(r - 1) * u - 0.2 * u, topo = -r * u + 0.24 * u;
  return [-1, 0, 1].map((k) => `M${f(cx + k * 0.2 * u)} ${f(base)}L${f(cx + k * 0.6 * u)} ${f(topo)}`).join("");
}

/**
 * Square da vovó desenhado ponto a ponto. Com `progresso` (0 a 1) ele vai
 * sendo crochetado grupo por grupo, na mesma ordem da peça de verdade.
 */
export const Square = memo(function Square({ cores = PALETAS[0], progresso = 1, className, x, y, width, height, titulo }) {
  const voltas = cores.length, u = 50 / voltas;
  const total = 2 * voltas * (voltas + 1);
  let resta = Math.round(progresso * total);
  const partes = [];
  for (let r = voltas; r >= 1; r--) {
    partes.push(<rect key={"f" + r} x={-r * u} y={-r * u} width={2 * r * u} height={2 * r * u} rx={u * 0.55} fill={cores[r - 1]} fillOpacity={progresso < 1 ? 0.16 : 1} />);
  }
  for (let r = 1; r <= voltas; r++) {
    for (let lado = 0; lado < 4; lado++) {
      const feitos = Math.max(0, Math.min(r, resta));
      resta -= feitos;
      const d = Array.from({ length: r }, (_, i) => grupo(r, i, u));
      const rot = `rotate(${lado * 90})`;
      if (feitos) {
        const cheio = d.slice(0, feitos).join("");
        partes.push(<path key={`s${r}-${lado}`} d={cheio} transform={rot} stroke="#2a1d14" strokeOpacity=".2" strokeWidth={u * 0.44} />);
        partes.push(<path key={`c${r}-${lado}`} d={cheio} transform={rot} stroke={cores[r - 1]} strokeWidth={u * 0.31} />);
      }
      if (feitos < r) partes.push(<path key={`v${r}-${lado}`} d={d.slice(feitos).join("")} transform={rot} stroke={cores[r - 1]} strokeOpacity=".32" strokeWidth={u * 0.2} />);
    }
  }
  return (
    <svg viewBox="-51 -51 102 102" className={className} {...{ x, y, width, height }} strokeLinecap="round" fill="none" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      {partes}
    </svg>
  );
});

/** Manta inteira de squares, para o topo da tela inicial. */
export const Manta = memo(function Manta({ className, colunas = 7, linhas = 5 }) {
  const lado = 100;
  return (
    <svg viewBox={`0 0 ${colunas * lado} ${linhas * lado}`} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>{PALETAS.map((p, i) => <symbol key={i} id={`manta-${i}`} viewBox="-51 -51 102 102"><Square cores={p} x={-51} y={-51} width={102} height={102} /></symbol>)}</defs>
      {Array.from({ length: colunas * linhas }, (_, k) => {
        const x = k % colunas, y = Math.floor(k / colunas);
        return <use key={k} href={`#manta-${(x * 2 + y * 3 + (y % 2)) % PALETAS.length}`} x={x * lado} y={y * lado} width={lado} height={lado} />;
      })}
    </svg>
  );
});

function Polvo() {
  const pernas = [
    "M92 118C76 128 66 140 50 134S38 112 50 114", "M104 124C96 144 90 158 74 154S66 138 76 138", "M120 126C120 146 114 162 122 166S138 158 131 152",
    "M136 124C144 144 150 158 166 154S174 138 164 138", "M148 118C164 128 174 140 190 134S202 112 190 114",
  ];
  return (
    <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true" strokeLinecap="round">
      <defs>
        <pattern id="malha" width="12" height="10" patternUnits="userSpaceOnUse"><path d="M1 2q4 1 4.5 7M10 2q-4 1-4.5 7" fill="none" stroke="#8f3b25" strokeOpacity=".34" strokeWidth="2" /></pattern>
        <clipPath id="cabeca"><path d="M120 22c36 0 54 26 54 52 0 24-12 36-22 48H88c-10-12-22-24-22-48 0-26 18-52 54-52Z" /></clipPath>
      </defs>
      <path d="M0 0h240v180H0z" fill="#CFE3D8" /><path d="M0 138h240v42H0z" fill="#81B29A" /><ellipse cx="122" cy="160" rx="86" ry="11" fill="#5d9079" />
      {pernas.map((d, i) => <g key={i} fill="none"><path d={d} stroke="#c8644a" strokeWidth="18" /><path d={d} stroke={C.rosa} strokeWidth="14" /><path d={d} stroke="#8f3b25" strokeOpacity=".4" strokeWidth="9" strokeDasharray="1 6" /></g>)}
      <g clipPath="url(#cabeca)"><path d="M60 16h120v112H60z" fill={C.rosa} /><path d="M150 10c14 40 6 84-16 118h60V10z" fill="#c8644a" /><path d="M60 16h120v112H60z" fill="url(#malha)" /><path d="M82 60c2-14 10-24 22-28" fill="none" stroke="#f6b9a6" strokeWidth="6" /></g>
      <circle cx="101" cy="82" r="8" fill={C.noite} /><circle cx="139" cy="82" r="8" fill={C.noite} /><circle cx="104" cy="79" r="2.6" fill="#fff" /><circle cx="142" cy="79" r="2.6" fill="#fff" />
      <path d="M112 94q8 8 16 0" fill="none" stroke={C.noite} strokeWidth="3.5" /><circle cx="88" cy="95" r="6" fill="#f3a48f" /><circle cx="152" cy="95" r="6" fill="#f3a48f" />
    </svg>
  );
}

function Sousplat() {
  const raios = (n, a, b, giro = 0) => Array.from({ length: n }, (_, i) => {
    const t = ((i + giro) / n) * 2 * Math.PI;
    return `M${f(Math.cos(t) * a)} ${f(Math.sin(t) * a)}L${f(Math.cos(t) * b)} ${f(Math.sin(t) * b)}`;
  }).join("");
  const petalas = (n, r, w, h, cor, giro) => Array.from({ length: n }, (_, i) => <ellipse key={i + cor} cx="0" cy={-r} rx={w} ry={h} fill={cor} stroke="#b9573d" strokeOpacity=".35" strokeWidth="1" transform={`rotate(${(i * 360) / n + giro})`} />);
  return (
    <svg viewBox="-120 -90 240 180" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true" strokeLinecap="round" fill="none">
      <path d="M-120-90h240V90h-240z" fill={C.lavanda} /><circle cx="4" cy="6" r="85" fill="#9384a8" />
      {Array.from({ length: 24 }, (_, i) => <circle key={i} cx="0" cy="-74" r="10.5" fill="#fff7ea" stroke="#d9c39c" strokeWidth="1.5" transform={`rotate(${i * 15})`} />)}
      <circle r="75" fill="#efe0c4" />
      {[1, 2, 3, 4, 5].map((r) => <path key={r} d={raios(12 * r + 12, 6 + r * 11.5, 14.5 + r * 11.5, r % 2 ? 0.5 : 0)} stroke="#fffaf0" strokeWidth="3.4" />)}
      {[1, 2, 3, 4, 5].map((r) => <circle key={"c" + r} r={16 + r * 11.5} stroke="#cbb489" strokeWidth="1.2" />)}
      {petalas(6, 21, 11, 14, "#c8644a", 30)}{petalas(6, 15, 9, 12, C.rosa, 0)}<circle r="7.5" fill={C.mostarda} stroke="#b98a3a" strokeWidth="1.5" />
    </svg>
  );
}

function Ecobag() {
  const rede = [];
  for (let l = 0; l < 9; l++) for (let c = -1; c < 11; c++) {
    const x = 58 + c * 13 + (l % 2 ? 6.5 : 0), y = 68 + l * 9.5;
    rede.push(`M${x} ${y}q6.5 13 13 0`);
  }
  return (
    <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true" strokeLinecap="round" fill="none">
      <defs><clipPath id="saco"><path d="M66 62h108c6 34 14 66 2 86-8 14-104 14-112 0-12-20-4-52 2-86Z" /></clipPath></defs>
      <path d="M0 0h240v180H0z" fill={C.mostarda} /><path d="M0 146h240v34H0z" fill="#e3b468" /><ellipse cx="124" cy="160" rx="72" ry="9" fill="#c4934a" />
      <path d="M86 62C84 4 156 4 154 62" stroke="#a9b6a0" strokeWidth="9" /><path d="M86 62C84 4 156 4 154 62" stroke="#fff" strokeOpacity=".6" strokeWidth="2.5" strokeDasharray="1 6" />
      <g clipPath="url(#saco)"><path d="M50 60h140v110H50z" fill="#e9d3a4" />
        <circle cx="92" cy="126" r="22" fill={C.rosa} /><circle cx="146" cy="130" r="21" fill={C.salvia} /><circle cx="120" cy="104" r="20" fill="#d9654a" /><circle cx="113" cy="97" r="5" fill="#f0a08c" /><circle cx="85" cy="118" r="5" fill="#f3b3a1" /><circle cx="139" cy="122" r="5" fill="#b4d6c4" />
        <path d={rede.join("")} stroke="#fffdf7" strokeWidth="2.8" /></g>
      <path d="M68 60h104" stroke="#fffdf7" strokeWidth="12" /><path d="M66 60h108" stroke="#cfae72" strokeWidth="2" strokeDasharray="1 6" />
      <path d="M92 74C90 22 150 22 148 74" stroke="#fffdf7" strokeWidth="9" /><path d="M92 74C90 22 150 22 148 74" stroke="#cfae72" strokeWidth="2" strokeDasharray="1 6" />
    </svg>
  );
}

const soma = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);
const FUNDOS = [C.lavanda, C.salvia, C.mostarda, "#EFA893"];

export function Capa({ receita }) {
  if (receita.foto) return <img src={receita.foto} alt={`Foto de ${receita.nome}`} className="h-full w-full object-cover" />;
  if (receita.capa === "polvo") return <Polvo />;
  if (receita.capa === "sousplat") return <Sousplat />;
  if (receita.capa === "ecobag") return <Ecobag />;
  const n = receita.capa === "square" ? 0 : soma(receita.id || receita.nome || "x");
  const cores = PALETAS[n % PALETAS.length];
  return (
    <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <path d="M0 0h240v180H0z" fill={FUNDOS[n % 4]} /><rect x="51" y="25" width="146" height="146" rx="12" fill="#3D405B" fillOpacity=".25" transform="rotate(-7 120 90)" />
      <g transform="rotate(-7 120 90)"><Square cores={cores} x={45} y={15} width={150} height={150} /></g>
    </svg>
  );
}
