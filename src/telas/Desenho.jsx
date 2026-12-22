import { memo, useEffect, useMemo, useState } from "react";
import { lerPecas } from "../pecas.js";
import { juntar } from "../ui.jsx";

const f = (n) => +n.toFixed(1);
const TAU = Math.PI * 2;

/** Calcula onde cada carreira fica no desenho (unidade: 1 = largura de um ponto). */
function medir(p) {
  if (["disco", "quadrada", "oval"].includes(p.forma)) {
    let raio = p.lado ? 0.1 : 0.7;
    const linhas = p.linhas.map((l) => { const a = raio; raio += Math.max(l.h, 0.8); return { ...l, a, b: raio }; });
    return { linhas, caixa: [-raio - 1 - (p.lado || 0) / 2, -raio - 1, 2 * raio + 2 + (p.lado || 0), 2 * raio + 2] };
  }
  const reta = p.forma === "reta";
  const largura = (n) => (reta ? n : Math.max(n / Math.PI, 1.2));
  let y = 0, antes = 0;
  // O enchimento arredonda a peça: a largura de cada carreira se mistura com a das vizinhas.
  let ws = p.linhas.map((l) => largura(l.pontos));
  if (p.cheia) for (let v = Math.max(2, Math.round(ws.length / 2)); v > 0; v--) {
    ws = ws.map((w, i) => ((i ? ws[i - 1] : Math.min(w, 1.2) * 0.4) + 2 * w + (i < ws.length - 1 ? ws[i + 1] : w * 0.86)) / 4);
  }
  if (p.cheia) antes = ws[0] * 0.45;
  const linhas = p.linhas.map((l, i) => {
    const w = ws[i], dr = (w - antes) / 2;
    // Peça redonda vista de lado: quando a carreira só alarga, ela quase não sobe.
    const alto = reta ? l.h : Math.max(Math.sqrt(Math.max(l.h * l.h - dr * dr, 0)), l.h * (p.virada ? 0.14 : 0.38));
    const o = { ...l, y, alto, w0: reta ? w : antes, w };
    y += alto; antes = w;
    return o;
  });
  const maior = Math.max(...linhas.map((l) => Math.max(l.w, l.w0)));
  // Tiras muito compridas ou muito largas são encurtadas para caber na tela.
  const ex = reta ? Math.min(1, (y * 2.2) / maior, 1) || 1 : 1, ey = reta ? Math.min(1, (maior * ex * 1.7) / y) : 1;
  const deCima = p.forma === "corpo" && !p.virada;
  linhas.forEach((l) => {
    l.alto *= ey; l.y = deCima ? l.y * ey : (y * ey - l.y * ey) - l.alto;
    l.w *= ex; l.w0 *= ex; l.invertida = !deCima;
  });
  const m = maior * ex, alt = y * ey, folga = Math.max(m, alt) * 0.04 + 0.3;
  return { linhas, caixa: [-m / 2 - folga, -folga, m + 2 * folga, alt + 2 * folga] };
}

// Ponto do contorno oval: duas retas de `lado` e duas meias-voltas de raio `r`.
const noOval = (t, r, lado) => {
  const m = Math.PI * r, d = t * (2 * lado + 2 * m), l = lado / 2;
  if (d < lado) return [-l + d, -r];
  if (d < lado + m) { const g = (d - lado) / r - Math.PI / 2; return [l + Math.cos(g) * r, Math.sin(g) * r]; }
  if (d < 2 * lado + m) return [l - (d - lado - m), r];
  const g = (d - 2 * lado - m) / r + Math.PI / 2; return [-l + Math.cos(g) * r, Math.sin(g) * r];
};
const caminhoAnel = (r, quadrada, lado) => {
  if (lado) return `M${f(-lado / 2)} ${f(-r)}H${f(lado / 2)}A${f(r)} ${f(r)} 0 0 1 ${f(lado / 2)} ${f(r)}H${f(-lado / 2)}A${f(r)} ${f(r)} 0 0 1 ${f(-lado / 2)} ${f(-r)}Z`;
  if (!quadrada) return `M0 ${f(-r)}A${f(r)} ${f(r)} 0 1 1 0 ${f(r)}A${f(r)} ${f(r)} 0 1 1 0 ${f(-r)}Z`;
  const c = Math.min(r * 0.18, 0.7);
  return `M${f(-r + c)} ${f(-r)}H${f(r - c)}Q${f(r)} ${f(-r)} ${f(r)} ${f(-r + c)}V${f(r - c)}Q${f(r)} ${f(r)} ${f(r - c)} ${f(r)}H${f(-r + c)}Q${f(-r)} ${f(r)} ${f(-r)} ${f(r - c)}V${f(-r + c)}Q${f(-r)} ${f(-r)} ${f(-r + c)} ${f(-r)}Z`;
};

/** Os "V" dos pontos de uma carreira; `parte` (0 a 1) desenha só o que já foi feito nela. */
function pontos(l, p, parte = 1) {
  let d = "";
  if (l.a != null) {
    const n = Math.min(l.vaos || l.pontos, 120), ate = Math.round(n * parte), q = p.forma === "quadrada";
    for (let i = 0; i < ate; i++) {
      const ponto = (t, r) => {
        if (p.lado) return noOval((t + 1) % 1, r, p.lado).map(f).join(" ");
        const g = t * TAU - Math.PI / 2, c = Math.cos(g), s = Math.sin(g), k = q ? 1 / Math.max(Math.abs(c), Math.abs(s)) : 1;
        return `${f(c * r * k)} ${f(s * r * k)}`;
      };
      const m = l.b - l.a, e = 0.36 / n;
      d += `M${ponto((i + 0.5) / n - e, l.b - m * 0.2)}L${ponto((i + 0.5) / n, l.a + m * 0.18)}L${ponto((i + 0.5) / n + e, l.b - m * 0.2)}`;
    }
    return d;
  }
  const n = Math.max(1, Math.min(Math.round(l.vaos && l.vaos < l.w ? l.vaos : l.w), 44)), ate = Math.round(n * parte);
  const topo = l.y + l.alto * 0.2, pe = l.y + l.alto * 0.82;
  for (let i = 0; i < ate; i++) {
    const t = (i + 0.5) / n - 0.5, w = (l.w + l.w0) / 2, m = (w / n) * 0.34;
    d += `M${f(t * w - m)} ${f(topo)}L${f(t * w)} ${f(pe)}L${f(t * w + m)} ${f(topo)}`;
  }
  return d;
}
const faixa = (l) => {
  const cima = (l.invertida ? l.w : l.w0) / 2, baixo = (l.invertida ? l.w0 : l.w) / 2, b = l.y + l.alto, c = Math.min(l.alto * 0.3, 0.5);
  return `M${f(-cima)} ${f(l.y)}H${f(cima)}Q${f(Math.max(cima, baixo) + c)} ${f(l.y + l.alto / 2)} ${f(baixo)} ${f(b)}H${f(-baixo)}Q${f(-Math.max(cima, baixo) - c)} ${f(l.y + l.alto / 2)} ${f(-cima)} ${f(l.y)}Z`;
};

const Carreira = memo(function Carreira({ l, p, estado, parte }) {
  const anel = l.a != null;
  const contorno = anel ? caminhoAnel((l.a + l.b) / 2, p.forma === "quadrada", p.lado) : faixa(l);
  const grosso = anel ? l.b - l.a : 0;
  const malha = Math.min(0.42, (anel ? grosso : l.alto) * 0.24);
  const cheio = estado === "feita" ? 1 : estado === "agora" ? parte : 0;
  const tinta = (cor, op, extra) => (anel ? <path d={contorno} fill="none" stroke={cor} strokeOpacity={op} strokeWidth={grosso * 0.97} {...extra} /> : <path d={contorno} fill={cor} fillOpacity={op} {...extra} />);
  const vs = cheio ? pontos(l, p, cheio) : "";
  return (
    <g data-passo={l.passo} className="desenho-carreira">
      {estado === "feita" ? (
        <>
          {tinta("#2a1d14", 0.3, { transform: "translate(.12 .34)" })}
          {tinta(l.cor, 1)}
          {!anel && <path d={contorno} fill="url(#volume)" />}
        </>
      ) : tinta(estado === "agora" ? "#F2CC8F" : l.cor, estado === "agora" ? 0.85 : 0.13)}
      {estado !== "feita" && <path d={pontos(l, p)} stroke={l.cor} strokeOpacity={estado === "agora" ? 0.55 : 0.3} strokeWidth={malha * 0.5} />}
      {vs && <>
        <path d={vs} stroke="#2a1d14" strokeOpacity=".34" strokeWidth={malha * 1.15} transform="translate(.05 .16)" />
        <path d={vs} stroke={l.cor} strokeWidth={malha} />
        <path d={vs} stroke="#fff" strokeOpacity=".5" strokeWidth={malha * 0.42} transform="translate(-.04 -.07)" />
      </>}
    </g>
  );
});

function Rosto({ linhas }) {
  const l = linhas[Math.floor(linhas.length * 0.58)], y = l.y + l.alto / 2, u = Math.max(...linhas.map((x) => x.w)) / 12;
  return (
    <g pointerEvents="none">
      {[-1, 1].map((k) => <g key={k}><ellipse cx={k * 2.3 * u} cy={y} rx={0.72 * u} ry={0.85 * u} fill="#2f3147" /><circle cx={k * 2.3 * u + 0.22 * u} cy={y - 0.3 * u} r={0.24 * u} fill="#fff" /><ellipse cx={k * 3.7 * u} cy={y + 1.3 * u} rx={0.7 * u} ry={0.45 * u} fill="#f3a48f" fillOpacity=".8" /></g>)}
      <path d={`M${f(-0.8 * u)} ${f(y + 1.2 * u)}q${f(0.8 * u)} ${f(0.9 * u)} ${f(1.6 * u)} 0`} stroke="#2f3147" strokeWidth={0.32 * u} />
    </g>
  );
}

/** Desenho de uma parte. As carreiras feitas ficam em relevo, a atual em amarelo e o resto só riscado. */
export function Peca({ peca: p, feitas, parte = 0, className, tocar, titulo, leve }) {
  const { linhas, caixa } = useMemo(() => medir(p), [p]);
  const toque = tocar && ((e) => { const g = e.target.closest?.("[data-passo]"); if (g) tocar(+g.dataset.passo); });
  // Disco: as voltas de fora ficam por baixo. Reta e corpo: a feita mais nova por cima.
  const ordem = linhas[0].a != null ? [...linhas].reverse() : linhas;
  return (
    <svg viewBox={caixa.map(f).join(" ")} className={className} onClick={toque} fill="none" strokeLinecap="round" strokeLinejoin="round" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <defs><linearGradient id="volume"><stop stopColor="#2a1d14" stopOpacity=".3" /><stop offset=".3" stopColor="#fff" stopOpacity=".16" /><stop offset=".62" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#2a1d14" stopOpacity=".34" /></linearGradient></defs>
      {leve ? ordem.map((l) => (l.a != null ? <path key={l.passo} d={caminhoAnel((l.a + l.b) / 2, p.forma === "quadrada", p.lado)} stroke={l.cor} strokeWidth={(l.b - l.a) * (l.passo % 2 ? 0.97 : 0.72)} /> : <path key={l.passo} d={faixa(l)} fill={l.cor} fillOpacity={l.passo % 2 ? 1 : 0.72} />)) : ordem.map((l) => <Carreira key={l.passo} l={l} p={p} estado={l.passo < feitas ? "feita" : l.passo === feitas ? "agora" : "falta"} parte={l.passo === feitas ? parte : 0} />)}
      {p.rosto && feitas > linhas[Math.floor(linhas.length * 0.75)].passo && <Rosto linhas={linhas} />}
    </svg>
  );
}

export const usePecas = (r) => useMemo(() => lerPecas(r).pecas, [r.texto, r.nome, r.fio, r.tipo, r.categoria]);

/** Desenho completo: a parte em andamento grande e as outras em miniatura. */
export default function Desenho({ receita, feitas, parte = 0, tocar, className, previa }) {
  const pecas = usePecas(receita);
  const atual = Math.max(0, pecas.findIndex((p) => feitas < p.fim));
  const noFim = pecas.length && feitas >= pecas.at(-1).fim;
  const [vista, setVista] = useState(noFim ? 0 : atual);
  useEffect(() => { if (!noFim) setVista(atual); }, [atual, noFim]);
  if (!pecas.length) return null;
  const p = pecas[Math.min(vista, pecas.length - 1)];
  const prontas = Math.min(Math.max(feitas - p.inicio, 0), p.linhas.length);
  const agora = p.linhas[prontas];
  return (
    <div className={juntar("flex min-h-0 flex-col items-center", className)}>
      <h2 className="text-center text-xl">{p.nome}</h2>
      {!previa && <p className="mt-0.5 text-center text-noite-suave">
        {!prontas ? `Começa na Carr. ${p.linhas[0].n}` : agora ? <>Feito até a Carr. {p.linhas[prontas - 1].n}. <b className="text-noite">Continue na Carr. {agora.n}.</b></> : "Esta parte está pronta."}
      </p>}
      <Peca peca={p} feitas={feitas} parte={parte} tocar={tocar} titulo={`Desenho de ${p.nome}: ${prontas} de ${p.linhas.length} carreiras feitas`} className={juntar("mt-3 min-h-0 w-full flex-1", tocar && "cursor-pointer")} />
      {pecas.length > 1 && (
        <div className="rolagem mt-3 max-w-full flex-none" role="group" aria-label="Partes da peça">
          {pecas.map((q, i) => (
            <button type="button" key={i} aria-pressed={vista === i} onClick={() => setVista(i)} className={juntar("flex w-24 flex-none flex-col items-center gap-1 rounded-2xl border-2 p-2", vista === i ? "border-noite bg-linho" : "border-trama bg-white")}>
              <Peca peca={q} feitas={feitas} className="h-14 w-full" /><span className="w-full truncate text-center text-[13px] font-bold">{q.nome}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
