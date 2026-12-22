/*
 * As aulas do Fiozary: cada ponto em movimentos pequenos, um desenho por movimento.
 * `cena` diz ao src/telas/Cena.jsx o que desenhar:
 *   em: "fora" | "dentro" (agulha), alcas: quantas na agulha, laco: fio por cima da agulha,
 *   seta: "entrar" | "puxar" | "tirar", tira: por quantas alças passa, prontos: pontos já feitos à direita.
 */
const entra = "Enfie a agulha no próximo ponto, por baixo das duas alcinhas do V.";
const puxa = (n) => `Passe o fio por cima da agulha e puxe para fora do ponto. Ficam ${n} alças na agulha.`;

export const AULAS = [
  { id: "segurar", nome: "Antes de começar", sigla: "", oque: "Como segurar a agulha e o fio, e fazer o primeiro nó.", video: "0RDqs6MPIsc", passos: [
    ["Segure a agulha como um lápis, com a mão que você escreve. O gancho fica virado para você.", { especial: "agulha" }],
    ["Faça um laço com o fio, deixando uns 15 cm de ponta. Passe a agulha por dentro do laço e pegue o fio comprido.", { especial: "no1" }],
    ["Puxe esse fio por dentro do laço e aperte com calma. Pronto, você tem 1 alça na agulha.", { especial: "no2" }],
  ], dica: "A alça tem que correr solta na agulha. Se ficar presa, você apertou demais." },
  { id: "corr", nome: "Correntinha", sigla: "corr", oque: "É o começo de quase tudo: um cordão de argolinhas.", video: "0RDqs6MPIsc", passos: [
    ["Com 1 alça na agulha, passe o fio por cima da agulha, de trás para a frente.", { especial: "corr", n: 2, laco: 1 }],
    ["Prenda o fio com o gancho e puxe por dentro da alça. Isso é 1 correntinha.", { especial: "corr", n: 3, seta: "tirar" }],
    ["Repita até ter a quantidade pedida. A alça que está na agulha não conta.", { especial: "corr", n: 5, conta: 1 }],
  ], dica: "Cada V deitado é 1 correntinha. Conte os V." },
  { id: "AM", nome: "Anel mágico", sigla: "AM", oque: "Começo de peça redonda que fecha sem deixar buraco no meio.", video: "KNy0U4EI5NI", passos: [
    ["Enrole o fio uma vez em volta de dois dedos, formando um anel. A ponta curta fica para baixo.", { especial: "am", q: 1 }],
    ["Passe a agulha por dentro do anel, pegue o fio comprido e puxe para fora. Faça 1 correntinha para prender.", { especial: "am", q: 2 }],
    ["Faça os pontos pedidos por dentro do anel, abraçando também a ponta curta.", { especial: "am", q: 3 }],
    ["Puxe a ponta curta. O anel aperta e o buraco some.", { especial: "am", q: 4 }],
  ], dica: "Se não conseguir, faça 2 correntinhas e coloque todos os pontos na primeira delas. Funciona igual." },
  { id: "pbx", nome: "Ponto baixíssimo", sigla: "pbx", oque: "Quase não tem altura. Serve para fechar a volta e fazer acabamento.", video: "0RDqs6MPIsc", passos: [
    [entra, { em: "dentro", alcas: 1, seta: "entrar" }],
    ["Passe o fio por cima da agulha.", { em: "dentro", alcas: 1, laco: 1 }],
    ["Puxe o fio de uma vez só: por dentro do ponto e também por dentro da alça da agulha.", { em: "fora", alcas: 1, seta: "tirar", feito: "pbx" }],
  ], dica: "Faça frouxo. Apertado, ele repuxa a peça." },
  { id: "pb", nome: "Ponto baixo", sigla: "pb", oque: "O ponto mais usado em amigurumi e cestos. Fica baixinho e firme.", video: "0RDqs6MPIsc", passos: [
    [entra, { em: "dentro", alcas: 1, seta: "entrar" }],
    [puxa(2), { em: "fora", alcas: 2, seta: "puxar" }],
    ["Passe o fio por cima da agulha outra vez.", { em: "fora", alcas: 2, laco: 1 }],
    ["Puxe o fio por dentro das 2 alças. Sobra 1 alça e o ponto está pronto.", { em: "fora", alcas: 1, seta: "tirar", feito: "pb" }],
  ], dica: "Antes de seguir, confira: tem que sobrar só 1 alça na agulha." },
  { id: "mpa", nome: "Meio ponto alto", sigla: "mpa", oque: "Fica entre o ponto baixo e o ponto alto.", video: "515ljWvNwnI", passos: [
    ["Primeiro passe o fio por cima da agulha. Só depois enfie no ponto.", { em: "fora", alcas: 1, laco: 1 }],
    [entra, { em: "dentro", alcas: 2, seta: "entrar" }],
    [puxa(3), { em: "fora", alcas: 3, seta: "puxar" }],
    ["Passe o fio por cima e puxe por dentro das 3 alças de uma vez. Ponto pronto.", { em: "fora", alcas: 1, seta: "tirar", feito: "mpa" }],
  ], dica: "Se as 3 alças estiverem apertadas, gire o gancho um pouco para baixo na hora de puxar." },
  { id: "pa", nome: "Ponto alto", sigla: "pa", oque: "Ponto alto e solto. Rende rápido em mantas, tapetes e roupas.", video: "voNB2MvNxLU", passos: [
    ["Passe o fio por cima da agulha uma vez.", { em: "fora", alcas: 1, laco: 1 }],
    [entra, { em: "dentro", alcas: 2, seta: "entrar" }],
    [puxa(3), { em: "fora", alcas: 3, seta: "puxar" }],
    ["Passe o fio por cima e puxe por dentro de 2 alças. Ficam 2.", { em: "fora", alcas: 2, seta: "tirar", tira: 2 }],
    ["Passe o fio por cima e puxe por dentro das 2 que sobraram. Ponto pronto.", { em: "fora", alcas: 1, seta: "tirar", feito: "pa" }],
  ], dica: "Lembre do ritmo: tira 2, tira 2." },
  { id: "pad", nome: "Ponto alto duplo", sigla: "pad", oque: "Um ponto alto com uma volta a mais. Fica bem comprido.", video: "XLQqbyFDrw8", passos: [
    ["Passe o fio por cima da agulha duas vezes.", { em: "fora", alcas: 1, laco: 2 }],
    [entra, { em: "dentro", alcas: 3, seta: "entrar" }],
    [puxa(4), { em: "fora", alcas: 4, seta: "puxar" }],
    ["Passe o fio e puxe por dentro de 2 alças. Repita: passe o fio e puxe por mais 2. Ficam 2.", { em: "fora", alcas: 2, seta: "tirar", tira: 2 }],
    ["Passe o fio e puxe pelas 2 últimas. Ponto pronto.", { em: "fora", alcas: 1, seta: "tirar", feito: "pad" }],
  ], dica: "O ritmo é: tira 2, tira 2, tira 2." },
  { id: "aum", nome: "Aumento", sigla: "aum", oque: "Dois pontos no mesmo buraquinho. É o que faz a peça crescer.", video: "H9H-VE6q2cs", passos: [
    ["Faça 1 ponto normal no próximo ponto.", { em: "fora", alcas: 1, feito: "pb" }],
    ["Enfie a agulha de novo no mesmo ponto, no mesmo lugar.", { em: "dentro", alcas: 1, seta: "entrar", feito: "pb" }],
    ["Faça outro ponto ali. Agora saem 2 pontos de um só.", { em: "fora", alcas: 1, feito: "aum" }],
  ], dica: "O aumento usa o ponto da carreira: em carreira de ponto baixo, 2 pb; em carreira de ponto alto, 2 pa." },
  { id: "dim", nome: "Diminuição", sigla: "dim", oque: "Junta dois pontos em um só. É o que faz a peça fechar.", video: "yPcNSircl7s", passos: [
    ["Enfie a agulha só na alcinha da frente do próximo ponto. Não puxe fio.", { em: "dentro", alcas: 1, seta: "entrar", alca: "frente" }],
    ["Sem tirar a agulha, enfie também na alcinha da frente do ponto seguinte. Ficam 3 alças na agulha.", { em: "dentro", alcas: 3, alca: "frente", alvo: 1 }],
    ["Passe o fio e puxe por dentro das 2 primeiras alças. Ficam 2.", { em: "fora", alcas: 2, seta: "tirar", tira: 2 }],
    ["Passe o fio e puxe pelas 2. Dois pontos viraram um.", { em: "fora", alcas: 1, seta: "tirar", feito: "dim" }],
  ], dica: "Em carreira de ponto alto, faça 2 pontos altos sem terminar (pare com 1 alça de cada um) e puxe o fio por todas as alças juntas." },
  { id: "BLO", nome: "Só na alça de trás", sigla: "BLO", oque: "Deixa uma linha marcada. Serve para dobrar o fundo do cesto ou fazer canelado.", video: "92uSo1iWxrE", passos: [
    ["Olhe o ponto de cima: ele forma um V deitado, com duas alcinhas.", { especial: "alcas", qual: "duas" }],
    ["Enfie a agulha só na alcinha de trás, a mais longe de você. A da frente fica livre.", { especial: "alcas", qual: "tras" }],
    ["Faça o ponto pedido normalmente.", { em: "fora", alcas: 1, feito: "pb" }],
  ], dica: "As alcinhas da frente ficam aparecendo como um cordãozinho. É assim mesmo." },
  { id: "FLO", nome: "Só na alça da frente", sigla: "FLO", oque: "O contrário do BLO. Deixa as alças de trás livres para usar depois.", video: "92uSo1iWxrE", passos: [
    ["Encontre o V deitado no alto do ponto.", { especial: "alcas", qual: "duas" }],
    ["Enfie a agulha só na alcinha da frente, a mais perto de você.", { especial: "alcas", qual: "frente" }],
    ["Faça o ponto pedido normalmente.", { em: "fora", alcas: 1, feito: "pb" }],
  ], dica: "Muito usado para fazer babado e saia de boneca." },
  { id: "pular", nome: "Pular ponto", sigla: "pular", oque: "Deixar um ponto sem trabalhar, para abrir um furinho.", video: "", passos: [
    ["Conte quantos pontos a receita manda pular. Não faça nada neles.", { especial: "pular", q: 1 }],
    ["Enfie a agulha no ponto seguinte e faça o que a receita pede.", { especial: "pular", q: 2 }],
  ], dica: "Quase sempre vem com correntinhas, que passam por cima do espaço." },
  { id: "leque", nome: "Leque", sigla: "", oque: "Vários pontos altos no mesmo lugar, que abrem como um leque.", video: "XEmopWF9e6s", passos: [
    ["Pule os pontos pedidos e faça 1 ponto alto no ponto seguinte.", { em: "fora", alcas: 1, feito: "pa" }],
    ["Faça os outros pontos altos no mesmo ponto, sem sair do lugar.", { em: "dentro", alcas: 2, seta: "entrar", feito: "leque3" }],
    ["Pule os pontos pedidos e prenda com 1 ponto baixo. O leque abre sozinho.", { em: "fora", alcas: 1, feito: "leque" }],
  ], dica: "Se o leque embolar, seus pontos altos estão curtos. Puxe o fio um pouco mais alto." },
  { id: "pico", nome: "Picô", sigla: "picô", oque: "Um biquinho para enfeitar a borda.", video: "XsszQDnZafg", passos: [
    ["Faça 3 correntinhas.", { especial: "pico", q: 1 }],
    ["Enfie a agulha na primeira das 3 correntinhas.", { especial: "pico", q: 2 }],
    ["Passe o fio e puxe por tudo, como um ponto baixíssimo. Formou o biquinho.", { especial: "pico", q: 3 }],
  ], dica: "Aperte só o ponto que fecha. As correntinhas ficam soltas." },
  { id: "pipoca", nome: "Ponto pipoca", sigla: "pipoca", oque: "Uma bolinha em relevo no meio do trabalho.", video: "FdwYh1ZSwDE", passos: [
    ["Faça 5 pontos altos no mesmo ponto.", { em: "fora", alcas: 1, feito: "leque" }],
    ["Tire a agulha da alça e enfie no primeiro dos 5 pontos altos.", { especial: "pipoca", q: 1 }],
    ["Pegue a alça que ficou solta e puxe por dentro. Os 5 se juntam e viram uma bolinha.", { especial: "pipoca", q: 2 }],
  ], dica: "A pipoca conta como 1 ponto só." },
  { id: "relevo", nome: "Ponto em relevo", sigla: "em relevo", oque: "Abraça o corpo do ponto de baixo em vez de entrar no V.", video: "JKj4Zxl0g2k", passos: [
    ["Passe o fio por cima da agulha. Olhe o ponto de baixo: o corpo dele é a haste.", { especial: "relevo", q: 1 }],
    ["Pela frente: entre pela frente, passe por trás da haste e saia na frente. Por trás é o contrário.", { especial: "relevo", q: 2 }],
    ["Puxe o fio e termine como um ponto alto comum: tira 2, tira 2.", { em: "fora", alcas: 1, feito: "pa" }],
  ], dica: "Dois pela frente e dois por trás fazem a sanfona dos gorros." },
  { id: "espiral", nome: "Marcador e espiral", sigla: "", oque: "Como saber onde a volta começa quando ela não fecha.", video: "9J0Yh4GklgQ", passos: [
    ["Coloque um marcador ou um clipe no primeiro ponto da volta.", { especial: "marcador", q: 1 }],
    ["Trabalhe até chegar no ponto marcado. A volta acabou quando a próxima agulhada for nele.", { especial: "marcador", q: 2 }],
    ["Tire o marcador, faça o ponto e coloque o marcador no ponto novo.", { especial: "marcador", q: 3 }],
  ], dica: "Conte os pontos no fim de cada volta. É mais fácil achar o erro logo." },
  { id: "subir", nome: "Fechar a volta e subir", sigla: "", oque: "Como terminar uma volta e começar a próxima na altura certa.", video: "", passos: [
    ["No fim da volta, enfie a agulha no primeiro ponto dela.", { em: "dentro", alcas: 1, seta: "entrar" }],
    ["Passe o fio e puxe por tudo. Isso é o ponto baixíssimo que fecha.", { em: "fora", alcas: 1, seta: "tirar", feito: "pbx" }],
    ["Suba com correntinhas: 1 para ponto baixo, 3 para ponto alto. As 3 valem como o primeiro ponto alto.", { especial: "subir" }],
  ], dica: "Em peça reta é igual: vire o trabalho e suba com as mesmas correntinhas." },
  { id: "arremate", nome: "Terminar e esconder o fio", sigla: "", oque: "Para a peça não desmanchar nunca.", video: "nq4IcTrO2XE", passos: [
    ["Corte o fio deixando uns 15 cm. Puxe a ponta por dentro da última alça e aperte.", { especial: "fim", q: 1 }],
    ["Coloque a ponta em uma agulha de tapeçaria e passe por dentro dos pontos, do lado de trás.", { especial: "fim", q: 2 }],
    ["Volte no sentido contrário por mais alguns pontos e corte a sobra.", { especial: "fim", q: 3 }],
  ], dica: "Se a parte vai ser costurada em outra, deixe 30 cm de fio e use essa ponta para costurar." },
];
export const aulaDe = (id) => AULAS.find((a) => a.id === id);

const NOMES = { pbx: ["ponto baixíssimo", "pontos baixíssimos"], pb: ["ponto baixo", "pontos baixos"], mpa: ["meio ponto alto", "meios pontos altos"], pa: ["ponto alto", "pontos altos"], pad: ["ponto alto duplo", "pontos altos duplos"], corr: ["correntinha", "correntinhas"], pt: ["ponto", "pontos"], pts: ["ponto", "pontos"] };
const qtd = (n, p) => `${n} ${NOMES[p][+n === 1 ? 0 : 1]}`;
/** Troca as siglas pelo nome inteiro. */
export const porExtenso = (t) => t
  .replace(/(\d+) (pbx|pb|mpa|pad|pa|corr|pts?)(?![\p{L}])/gu, (_, n, p) => qtd(n, p))
  .replace(/(?<![\p{L}])pbx(?![\p{L}])/gu, "ponto baixíssimo").replace(/(?<![\p{L}])pb(?![\p{L}])/gu, "ponto baixo").replace(/(?<![\p{L}])mpa(?![\p{L}])/gu, "meio ponto alto")
  .replace(/(?<![\p{L}])pad(?![\p{L}])/gu, "ponto alto duplo").replace(/(?<![\p{L}])pa(?![\p{L}])/gu, "ponto alto").replace(/(?<![\p{L}])pts(?![\p{L}])/gu, "pontos").replace(/(?<![\p{L}])pt(?![\p{L}])/gu, "ponto").replace(/(?<![\p{L}])corr(?![\p{L}])/gu, "correntinhas").replace(/(\d+ª|última|na|cada) correntinhas/g, "$1 correntinha")
  .replace(/(\d+) aum(?![\p{L}])/gu, (_, n) => `${n} aumento${+n === 1 ? "" : "s"}`).replace(/(\d+) dim(?![\p{L}])/gu, (_, n) => `${n} ${+n === 1 ? "diminuição" : "diminuições"}`)
  .replace(/em BLO/g, "pegando só a alcinha de trás").replace(/em FLO/g, "pegando só a alcinha da frente").replace(/no AM/g, "dentro do anel mágico").replace(/(?<![\p{L}])AM(?![\p{L}])/gu, "anel mágico").replace(/(?<![\p{L}])BLO(?![\p{L}])/gu, "alcinha de trás").replace(/(?<![\p{L}])FLO(?![\p{L}])/gu, "alcinha da frente");

// Separa por vírgula sem quebrar o que está entre colchetes.
const fatias = (t) => t.split(/,\s*(?![^[]*\])/).map((x) => x.trim()).filter(Boolean);
const maiuscula = (t) => t[0].toUpperCase() + t.slice(1);

function frase(t, ponto) {
  let m;
  if ((m = /^(\d+) (pbx|pb|mpa|pa|pad) no AM$/.exec(t))) return `Faça um anel mágico e, dentro dele, ${qtd(m[1], m[2])}.`;
  if ((m = /^(\d+) aum(?: em (pb|pa|mpa))?$/.exec(t))) { const p = NOMES[m[2] || ponto][1]; return +m[1] === 1 ? `Faça 1 aumento: 2 ${p} no mesmo ponto.` : `Faça ${m[1]} aumentos seguidos: em cada ponto de baixo, coloque 2 ${p}.`; }
  if ((m = /^(\d+) dim$/.exec(t))) return +m[1] === 1 ? "Faça 1 diminuição: junte os 2 próximos pontos em um só." : `Faça ${m[1]} diminuições seguidas: junte os pontos de 2 em 2.`;
  if ((m = /^(\d+) (pbx|pb|mpa|pa|pad)( em BLO| em FLO)?$/.exec(t))) return `Faça ${qtd(m[1], m[2])}${+m[1] > 1 ? ", um em cada ponto de baixo" : " no próximo ponto"}${m[3] ? `, ${porExtenso(m[3].trim())}` : ""}.`;
  if ((m = /^(\d+) corr$/.exec(t))) return `Faça ${qtd(m[1], "corr")}.`;
  if ((m = /^pular (\d+) pts?$/.exec(t))) return `Pule ${qtd(m[1], "pt")}: não faça nada ${+m[1] === 1 ? "nele" : "neles"}.`;
  if ((m = /^(\d+) pipocas?$/.exec(t))) return `Faça ${m[1]} ponto pipoca: 5 pontos altos no mesmo ponto, juntos em uma bolinha.`;
  if ((m = /^(\d+) picôs?$/.exec(t))) return `Faça ${m[1]} picô: 3 correntinhas presas na primeira delas.`;
  if ((m = /^repetir as Carr\. (\d+) e (\d+)/.exec(t))) return `Repita a carreira ${m[1]}, depois a ${m[2]}, sempre uma de cada vez.`;
  const e = porExtenso(t);
  return (/^\d/.test(e) ? "Faça " + e : maiuscula(e)) + ".";
}

const SOLTA = /^(com|voltando|voltar|por trás|pegando|contando|fechando|sem|pt com|unindo)/;
function acrescentar(l, x, ponto, aberta) {
  const ultimo = l.at(-1), solta = !/^(\d|pular|repetir)/.test(x);
  if (ultimo && !ultimo.sub && ((aberta && !/^(em cada|no pt)/.test(x)) || (solta && SOLTA.test(x)))) { ultimo.frase = ultimo.frase.replace(/\.$/, "") + ", " + porExtenso(x) + "."; return aberta; }
  l.push({ frase: frase(x, ponto) });
  return solta && !/^repetir/.test(x);
}
const juntarFrases = (xs, ponto) => { const l = []; let a = false; for (const x of xs) a = acrescentar(l, x, ponto, a); return l.map((y) => y.frase); };

/**
 * Explica uma carreira em frases simples.
 * Devolve { passos: [{ frase, sub? }], conta, aulas } — `aulas` são as lições dos pontos usados nela.
 */
export function explicar(blocos, indice) {
  const b = blocos[indice], t = b.texto;
  // O aumento usa o ponto da carreira; sem ele no texto, vale o das carreiras de trás.
  let ponto = null;
  for (let i = indice; i >= 0 && !ponto && blocos[i].tipo !== "parte"; i--) if (blocos[i].tipo === "carreira") ponto = /(?<![\p{L}])(pa|mpa|pb|pad)(?![\p{L}])/u.exec(blocos[i].texto)?.[1];
  ponto ||= "pb";
  const passos = [];
  let aberta = false; // "em cada canto 2 pa, 2 corr, 2 pa": o que vem depois ainda é a mesma frase
  for (const x of fatias(t)) {
    const m = /^\[(.+)\](?: x(\d+))?(.*)$/.exec(x);
    if (m) {
      const onde = m[3].trim();
      passos.push({ frase: m[2] ? `Repita ${m[2]} vezes esta sequência${onde ? ", " + porExtenso(onde) : ""}:` : `${maiuscula(porExtenso(onde || "faça"))}, faça tudo isto:`, sub: juntarFrases(fatias(m[1]), ponto), vezes: +m[2] || 0 });
      aberta = false; continue;
    }
    aberta = acrescentar(passos, x, ponto, aberta);
  }
  if (/repetir as Carr/.test(t)) passos.splice(1);
  let base = "";
  for (let i = indice - 1; i >= 0 && blocos[i].tipo === "nota" && !base; i--) base = /^Base: (\d+) corr/.exec(blocos[i].texto)?.[1] || "";
  if (base) passos.unshift({ frase: `Faça ${base} correntinhas. Elas são a base.` });
  const tem = (r) => new RegExp(`(?<![\\p{L}])(?:${r})(?![\\p{L}])`, "u").test(t);
  const aulas = [base && "corr", tem("AM") && "AM", tem("corr") && "corr", tem("pb") && "pb", tem("mpa") && "mpa", tem("pa") && "pa", tem("pad") && "pad", tem("aum") && "aum", tem("dim") && "dim", tem("pbx") && "pbx", tem("BLO") && "BLO", tem("FLO") && "FLO", tem("pular") && "pular", (/\d pa no mesmo pt|leque/.test(t)) && "leque", tem("picô") && "pico", tem("pipoca") && "pipoca", /relevo/.test(t) && "relevo"].filter(Boolean);
  if ((tem("aum") || tem("dim")) && !aulas.includes(ponto)) aulas.unshift(ponto);
  // "repetir as Carr. 2 e 3": ensina os pontos daquelas carreiras.
  const rep = /repetir as Carr\. (\d+)/.exec(t);
  if (rep) for (let i = indice - 1, k = 0; i >= 0 && k < 2; i--) if (blocos[i].tipo === "carreira") { k++; aulas.push(...explicar(blocos, i).aulas); }
  return { passos, conta: /^\d+$/.test(b.total || "") ? `No fim, conte: tem que dar ${b.total} pontos.` : b.total ? `No fim, você tem ${b.total}.` : "", aulas: [...new Set(aulas)] };
}
