// Um quadro da aula: a agulha, o fio e o ponto, sempre com o mesmo desenho para comparar um passo com o outro.
const ROSA = "#E07A5F", ESCURO = "#a9472f", MOSTARDA = "#e8b04a", NOITE = "#3D405B", SETA = "#35664e";
const Fio = ({ d, cor = ROSA, w = 7 }) => <><path d={d} stroke={NOITE} strokeOpacity=".32" strokeWidth={w + 2.4} /><path d={d} stroke={cor} strokeWidth={w} /><path d={d} stroke="#fff" strokeOpacity=".32" strokeWidth={w * 0.28} strokeDasharray="1 6" /></>;
const V = ({ x, y, cor = ROSA, frente = cor, tras = cor, op = 1 }) => <g opacity={op}><Fio w={5.5} cor={tras} d={`M${x + 12} ${y - 4}Q${x} ${y - 9} ${x - 12} ${y}`} /><Fio w={5.5} cor={frente} d={`M${x + 12} ${y + 3}Q${x} ${y + 9} ${x - 12} ${y}`} /></g>;
const Seta = ({ d }) => <path d={d} stroke={SETA} strokeWidth="4.5" markerEnd="url(#ponta-seta)" />;

/** Agulha da direita (cabo) para a esquerda (gancho). */
function Agulha({ x, y, x2 = 236, y2 = 18, frente }) {
  const a = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI, c = Math.hypot(x2 - x, y2 - y);
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`} opacity={frente ? 1 : 1}>
      <path d={`M${c} -5H17Q13 -5 13 -1Q12 3 7 2Q6 -2 9 -6Q2 -8 -2 -2Q-4 6 6 7H${c}Z`} fill="#8d8fa8" stroke={NOITE} strokeWidth="1.6" />
      <path d={`M20 -2H${c}`} stroke="#fff" strokeOpacity=".6" strokeWidth="2" />
    </g>
  );
}
/** Alças enroladas na agulha, contadas a partir do gancho. */
function Alcas({ n, x, y, x2 = 236, y2 = 18, ini = 34, corte = 0 }) {
  const c = Math.hypot(x2 - x, y2 - y), ux = (x2 - x) / c, uy = (y2 - y) / c, a = (Math.atan2(uy, ux) * 180) / Math.PI;
  return Array.from({ length: n }, (_, i) => {
    const d = ini + i * 17, cx = x + ux * d, cy = y + uy * d, cor = i < corte ? MOSTARDA : ROSA;
    return <g key={i} transform={`translate(${cx} ${cy}) rotate(${a + 6})`}><Fio w={6} cor={cor} d="M-3 10Q-9 -1 -2 -10Q4 -13 6 -5" /><path d="M6 -5Q7 4 -3 10" stroke={cor} strokeWidth="6" strokeOpacity=".38" /></g>;
  });
}
const Rotulo = ({ x, y, children }) => <g><rect x={x - 28} y={y - 12} width="56" height="19" rx="9.5" fill={NOITE} /><text x={x} y={y + 2} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">{children}</text></g>;

const TOPO = 118;
/** Haste de um ponto pronto, plantada em `x` e com a cabeça em `xt`. */
function Ponto({ x, xt = x, tipo, cor = ROSA }) {
  const h = { pbx: 5, pb: 17, mpa: 27, pa: 40, pad: 54 }[tipo], y = TOPO - h;
  return (
    <g>
      {h > 8 && <><Fio w={5} cor={cor} d={`M${x - 3} ${TOPO}L${xt - 4} ${y}`} /><Fio w={5} cor={cor} d={`M${x + 3} ${TOPO}L${xt + 4} ${y}`} /></>}
      {(tipo === "pa" || tipo === "pad") && <Fio w={4} cor={ESCURO} d={`M${(x + xt) / 2 - 7} ${TOPO - h * 0.42}l14 -5`} />}
      {tipo === "pad" && <Fio w={4} cor={ESCURO} d={`M${(x + xt) / 2 - 7} ${TOPO - h * 0.66}l14 -5`} />}
      <V x={xt} y={y - 2} cor={cor} />
    </g>
  );
}
function Feito({ tipo, x }) {
  if (!tipo) return null;
  if (tipo === "aum") return <><Ponto x={x} xt={x - 12} tipo="pb" cor={MOSTARDA} /><Ponto x={x} xt={x + 13} tipo="pb" cor={MOSTARDA} /></>;
  if (tipo === "dim") return <><Fio w={5} cor={MOSTARDA} d={`M${x - 26} ${TOPO}L${x - 13} ${TOPO - 17}`} /><Fio w={5} cor={MOSTARDA} d={`M${x} ${TOPO}L${x - 13} ${TOPO - 17}`} /><V x={x - 13} y={TOPO - 19} cor={MOSTARDA} /></>;
  if (tipo.startsWith("leque")) { const n = +tipo.slice(5) || 5; return Array.from({ length: n }, (_, i) => <Ponto key={i} x={x} xt={x + ((n - 1) / 2 - i) * -21 + (n < 5 ? 10 : 0)} tipo="pa" cor={MOSTARDA} />); }
  return <Ponto x={x} tipo={tipo} cor={MOSTARDA} />;
}
const Tecido = ({ alvo, alca }) => (
  <g>
    <rect x="-4" y={TOPO + 2} width="248" height="60" fill={ROSA} fillOpacity=".55" />
    {[0, 1].map((l) => Array.from({ length: 9 }, (_, i) => <path key={l + "-" + i} d={`M${2 + i * 28} ${TOPO + 14 + l * 20}l8 12l8 -12`} stroke={ESCURO} strokeOpacity=".5" strokeWidth="4" />))}
    {Array.from({ length: 9 }, (_, i) => { const x = 10 + i * 28; return <V key={i} x={x} y={TOPO + 2} cor={i === alvo ? MOSTARDA : ROSA} tras={i === alvo && alca === "frente" ? ROSA : i === alvo ? MOSTARDA : ROSA} />; })}
  </g>
);

function Comum({ em, alcas = 1, laco = 0, seta, tira, feito, alca, alvo = 0 }) {
  const x = 94 - alvo * 28, dentro = em === "dentro", alto = feito && /leque|pa/.test(feito);
  const p = dentro ? [x - 10, TOPO + 12, 214, 6] : [70, alto ? 48 : 62, 238, alto ? 4 : 14];
  const c = Math.hypot(p[2] - p[0], p[3] - p[1]), em2 = (d) => [p[0] + ((p[2] - p[0]) * d) / c, p[1] + ((p[3] - p[1]) * d) / c];
  const ini = dentro ? 56 : 34, [ax, ay] = em2(ini + (alcas - 1) * 17 + 2), pontoX = feito && !feito.startsWith("leque") ? x : 122;
  return (
    <>
      <Ponto x={150} tipo="pb" /><Ponto x={178} tipo="pb" /><Ponto x={206} tipo="pb" />
      {!feito && <Fio w={5} d={`M${ax - 3} ${ay + 9}Q${ax} ${TOPO - 26} 138 ${TOPO - 18}`} />}
      {feito && <Fio w={5} cor={MOSTARDA} d={`M${em2(ini)[0] - 3} ${em2(ini)[1] + 9}Q${em2(ini)[0] - 10} ${em2(ini)[1] + 18} ${pontoX} ${TOPO - (alto ? 40 : feito === "pbx" ? 6 : 18)}`} />}
      {dentro && <Agulha x={p[0]} y={p[1]} x2={p[2]} y2={p[3]} />}
      <Tecido alvo={feito && !dentro ? -1 : 3 - alvo} alca={alca} />
      {dentro && <V x={x} y={TOPO + 2} frente={MOSTARDA} tras="transparent" />}
      <Feito tipo={feito} x={x} />
      {!dentro && <Agulha x={p[0]} y={p[1]} x2={p[2]} y2={p[3]} />}
      <Alcas n={alcas} x={p[0]} y={p[1]} x2={p[2]} y2={p[3]} ini={ini} corte={seta === "puxar" ? 1 : feito ? 1 : 0} />
      {Array.from({ length: laco }, (_, i) => { const [lx, ly] = em2(dentro ? 6 : 14 + i * 9); return <Fio key={i} cor={MOSTARDA} w={6} d={`M${lx - 52} ${ly - 24}Q${lx - 12} ${ly - 30} ${lx + 3} ${ly - 8}Q${lx + 6} ${ly + 4} ${lx - 4} ${ly + 12}`} />; })}
      {!laco && <Fio cor={MOSTARDA} w={5} d={dentro ? `M-6 58Q18 80 ${x - 34} ${TOPO - 14}` : `M-6 40Q24 26 ${p[0] - 2} ${p[1] - 3}`} />}
      {seta === "entrar" && <Seta d={`M${x + 4} 48Q${x - 14} 76 ${x - 3} ${TOPO - 12}`} />}
      {seta === "puxar" && <Seta d={`M${x - 14} ${TOPO - 4}Q${x - 36} 92 ${x - 26} 78`} />}
      {seta === "tirar" && <Seta d={`M${em2(ini + 44)[0]} ${em2(ini + 44)[1] - 22}Q${em2(ini + 14)[0]} ${em2(ini + 14)[1] - 34} ${em2(ini - 12)[0]} ${em2(ini - 12)[1] - 22}`} />}
      <Rotulo x={208} y={dentro ? 62 : 66}>{alcas} {alcas === 1 ? "alça" : "alças"}</Rotulo>
      {tira && <Rotulo x={34} y={20}>tira {tira}</Rotulo>}
    </>
  );
}
const Correntes = ({ n, x = 130, y = 84, passo = 24, cor = ROSA, conta }) => Array.from({ length: n }, (_, i) => <g key={i}><V x={x + i * passo} y={y + i * 3} cor={i ? cor : MOSTARDA} />{conta && <text x={x + i * passo} y={y + i * 3 + 30} textAnchor="middle" fontSize="14" fontWeight="800" fill={NOITE}>{n - i}</text>}</g>);

const ESPECIAL = {
  agulha: () => <><Agulha x={40} y={96} x2={232} y2={52} /><path d="M112 72L160 61" stroke={MOSTARDA} strokeWidth="13" /><Seta d="M52 58Q38 66 42 84" /><Rotulo x={62} y={46}>gancho</Rotulo><Seta d="M150 104Q142 94 140 78" /><g><rect x="104" y="106" width="104" height="19" rx="9.5" fill={NOITE} /><text x="156" y="120" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">segure aqui</text></g></>,
  no1: () => <><Fio d="M-6 60Q60 40 104 66Q138 92 104 116Q70 128 66 96Q66 66 120 52Q170 40 180 160" /><Agulha x={84} y={92} x2={236} y2={70} /><Seta d="M70 30Q90 44 90 74" /></>,
  no2: () => <><Fio d="M-6 104Q50 108 96 112" /><Fio d="M96 112Q120 118 128 160" cor={ROSA} /><circle cx="98" cy="111" r="11" fill={ROSA} stroke={NOITE} strokeOpacity=".4" strokeWidth="2" /><Fio w={6} d="M98 104Q84 80 104 66" /><Agulha x={82} y={80} x2={236} y2={48} /><Fio w={6} d="M104 66Q118 72 100 104" /><Rotulo x={196} y={98}>1 alça</Rotulo></>,
  corr: ({ n, laco, seta, conta }) => <><Fio w={5} cor={MOSTARDA} d={laco ? "M-6 40Q50 24 82 62Q86 78 74 90" : "M-6 74Q30 60 74 82"} />{Correntes({ n: Math.min(n, 5), x: 126, y: 92, conta })}<Agulha x={66} y={84} x2={236} y2={30} /><Alcas n={1} x={66} y={84} x2={236} y2={30} ini={40} />{seta && <Seta d="M126 34Q100 22 78 52" />}{!conta && <Rotulo x={44} y={136}>{n} corr</Rotulo>}</>,
  am: ({ q }) => (
    <>
      {q < 4 ? <Fio d="M-6 36Q60 14 118 34Q164 56 150 100Q130 140 88 126Q52 108 70 66Q88 34 132 46" cor={ROSA} /> : <Fio d="M-6 36Q50 40 104 78" />}
      {q < 4 ? <Fio cor={MOSTARDA} d="M132 46Q176 62 172 152" /> : <Fio cor={MOSTARDA} d="M118 92Q150 116 156 152" />}
      {q === 1 && <><Rotulo x={196} y={120}>ponta</Rotulo><Rotulo x={34} y={66}>novelo</Rotulo></>}
      {q === 2 && <><Agulha x={92} y={84} x2={238} y2={60} /><Alcas n={1} x={92} y={84} x2={238} y2={60} ini={36} /><Seta d="M58 40Q76 54 88 74" /></>}
      {q === 3 && Array.from({ length: 5 }, (_, i) => { const g = (200 + i * 36) * (Math.PI / 180), cx = 110, cy = 84, r = 44; return <g key={i} transform={`translate(${cx + Math.cos(g) * r} ${cy + Math.sin(g) * r}) rotate(${200 + i * 36 + 90})`}><Fio w={4.5} cor={MOSTARDA} d="M-3 8L-5 -10M3 8L5 -10" /><V x={0} y={-13} cor={MOSTARDA} /></g>; })}
      {q === 4 && <>{Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(110 84) rotate(${i * 60})`}><Fio w={5} d="M-3 -6L-6 -26M3 -6L6 -26" /><V x={0} y={-30} /></g>)}<Seta d="M184 112Q190 130 186 146" /></>}
    </>
  ),
  alcas: ({ qual }) => <><rect x="-4" y="92" width="248" height="70" fill={ROSA} fillOpacity=".5" />{Array.from({ length: 4 }, (_, i) => { const x = 28 + i * 62, al = i === 1; return <g key={i}><path d={`M${x - 12} 116l12 20l12 -20`} stroke={ESCURO} strokeOpacity=".5" strokeWidth="6" /><Fio w={9} cor={al && qual !== "frente" ? MOSTARDA : ROSA} d={`M${x + 28} 80Q${x} 66 ${x - 28} 86`} />{al && qual !== "duas" && <Agulha x={x - 16} y={qual === "tras" ? 88 : 108} x2={236} y2={qual === "tras" ? 6 : 24} />}{al && qual === "tras" && <Fio w={9} cor={MOSTARDA} d={`M${x + 2} 73Q${x - 10} 74 ${x - 28} 86`} />}<Fio w={9} cor={al && qual !== "tras" ? MOSTARDA : ROSA} d={`M${x + 28} 92Q${x} 106 ${x - 28} 86`} /></g>; })}<text x="90" y="56" textAnchor="middle" fontSize="13" fontWeight="800" fill={NOITE}>{qual === "frente" ? "" : "trás"}</text><text x="90" y="128" textAnchor="middle" fontSize="13" fontWeight="800" fill={NOITE}>{qual === "tras" ? "" : "frente"}</text></>,
  pular: ({ q }) => <><Tecido alvo={q === 2 ? 2 : -1} /><Ponto x={150} tipo="pa" /><Ponto x={178} tipo="pa" /><Ponto x={206} tipo="pa" />{[94, 122].map((x) => <g key={x}><path d={`M${x - 7} ${TOPO - 20}l14 14m0 -14l-14 14`} stroke={SETA} strokeWidth="4.5" /></g>)}{q === 1 ? <Rotulo x={108} y={78}>pular 2</Rotulo> : <><Seta d="M140 60Q80 34 66 98" /><Rotulo x={42} y={60}>aqui</Rotulo></>}</>,
  pico: ({ q }) => <><Tecido alvo={-1} /><Ponto x={150} tipo="pb" /><Ponto x={178} tipo="pb" /><Ponto x={122} tipo="pb" />{q < 3 ? <><g transform="rotate(-70 122 96)">{Correntes({ n: 3, x: 140, y: 90, passo: 22 })}</g>{q === 2 && <Seta d="M60 44Q74 88 112 88" />}<Rotulo x={196} y={50}>3 corr</Rotulo></> : <><Fio w={7} cor={MOSTARDA} d="M118 96Q92 66 118 52Q146 62 126 96" /><Rotulo x={186} y={62}>picô</Rotulo></>}</>,
  pipoca: ({ q }) => q === 1 ? <><Tecido alvo={-1} /><Feito tipo="leque" x={110} /><Agulha x={146} y={78} x2={238} y2={20} /><Fio w={6} cor={ROSA} d="M66 74Q44 52 58 40Q74 44 68 74" /><Seta d="M150 32Q100 6 66 30" /></> : <><Tecido alvo={-1} />{[-1, 0, 1].map((k) => <Fio key={k} w={11} cor={k ? MOSTARDA : ROSA} d={`M110 ${TOPO}Q${110 + k * 36} ${TOPO - 26} 110 ${TOPO - 46}`} />)}<V x={110} y={TOPO - 50} cor={MOSTARDA} /><Rotulo x={184} y={74}>1 ponto</Rotulo></>,
  relevo: ({ q }) => <><rect x="-4" y="140" width="248" height="30" fill={ROSA} fillOpacity=".5" />{[60, 110, 160].map((x) => <g key={x}><Fio w={8} cor={x === 110 ? MOSTARDA : ROSA} d={`M${x} 142V84`} /><V x={x} y={80} cor={x === 110 ? MOSTARDA : ROSA} /></g>)}{q === 1 ? <><Seta d="M150 40Q190 80 126 112" /><Rotulo x={62} y={40}>haste</Rotulo></> : <><Agulha x={66} y={118} x2={236} y2={92} /><Fio w={8} cor={MOSTARDA} d="M110 142V84" /><Fio w={8} d="M60 142V84" /><path d="M64 118L84 115" stroke="#8d8fa8" strokeWidth="12" strokeLinecap="butt" /></>}</>,
  marcador: ({ q }) => { const n = 12, ate = q === 1 ? 1 : q === 2 ? 12 : 13; return <>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(120 80) rotate(${i * 30})`}><Fio w={5} d="M-3 -10L-7 -30M3 -10L7 -30" /><V x={0} y={-34} /></g>)}{Array.from({ length: Math.min(ate, 12) }, (_, i) => <g key={"b" + i} transform={`translate(120 80) rotate(${i * 30 + 6})`}><path d="M-9 -52L0 -44L9 -52" stroke={MOSTARDA} strokeWidth="6" /></g>)}<path d={q === 3 ? "M128 18q14 -14 22 0q4 14 -16 12" : "M126 40q18 -16 26 -2q4 16 -18 14"} stroke={SETA} strokeWidth="5" />{q === 2 && <Seta d="M82 14Q100 4 116 14" />}<Rotulo x={200} y={36}>marca</Rotulo></>; },
  subir: () => <><Tecido alvo={-1} /><g transform="rotate(-82 122 104)">{Correntes({ n: 3, x: 138, y: 100, passo: 22 })}</g><Ponto x={164} tipo="pa" cor={ROSA} /><Rotulo x={64} y={70}>3 corr</Rotulo><Rotulo x={208} y={70}>1 pa</Rotulo><text x="138" y="60" textAnchor="middle" fontSize="20" fontWeight="800" fill={NOITE}>=</text></>,
  fim: ({ q }) => <><Tecido alvo={-1} />{q === 1 ? <><Ponto x={122} tipo="pb" /><Ponto x={150} tipo="pb" /><Fio w={6} d="M120 96Q92 72 112 54Q134 62 120 80Q100 92 40 70" cor={MOSTARDA} /><Seta d="M70 50Q48 48 32 58" /></> : <><path d={q === 2 ? "M30 134H150" : "M150 134H40"} stroke={MOSTARDA} strokeWidth="6" strokeDasharray="14 12" />{q === 2 ? <><path d="M150 134L214 118" stroke="#8d8fa8" strokeWidth="6" /><path d="M202 121l6 -1.5" stroke="#fff" strokeWidth="2.4" /></> : <><path d="M150 146H60" stroke={MOSTARDA} strokeWidth="6" strokeDasharray="14 12" /><path d="M46 108l-22 -28m0 28l22 -28" stroke="#8d8fa8" strokeWidth="6" /><circle cx="22" cy="114" r="7" stroke={SETA} strokeWidth="4" /><circle cx="48" cy="114" r="7" stroke={SETA} strokeWidth="4" /></>}</>}</>,
};

export default function Cena({ cena, titulo, className }) {
  const E = ESPECIAL[cena.especial];
  return (
    <svg viewBox="0 0 240 160" role="img" aria-label={titulo} className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <defs><marker id="ponta-seta" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto-start-reverse"><path d="M1 1L9 5L1 9Z" fill={SETA} /></marker></defs>
      {E ? <E {...cena} /> : <Comum {...cena} />}
    </svg>
  );
}
