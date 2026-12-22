/*
 * Formatador inteligente do Fiozary.
 * Transforma um rascunho em português solto em receita técnica brasileira,
 * calcula o total de pontos de cada carreira e confere se a conta fecha.
 * Funciona sem internet: são regras, não IA.
 */

const NUMEROS = {
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, três: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8,
  nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16,
  dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60,
};
const ORDINAIS = {
  primeira: 1, segunda: 2, terceira: 3, quarta: 4, quinta: 5, sexta: 6, sétima: 7, setima: 7, oitava: 8, nona: 9,
  décima: 10, decima: 10,
};

// \b não entende acentos; estas bordas entendem.
const L = "(?<![\\p{L}\\d])";
const R = "(?![\\p{L}\\d])";
const re = (corpo, flags = "giu") => new RegExp(L + "(?:" + corpo + ")" + R, flags);

const ORDEM_NUMEROS = Object.keys(NUMEROS).sort((a, b) => b.length - a.length);
const RE_DEZENA = re("(vinte|trinta|quarenta|cinquenta|sessenta) e (um|uma|dois|duas|tr[eê]s|quatro|cinco|seis|sete|oito|nove)");
const RE_NUMERO = re(ORDEM_NUMEROS.join("|"));
const RE_ORDINAL = re("(" + Object.keys(ORDINAIS).join("|") + ") (?:carreira|volta|rodada)");

const SIGLAS = [
  [re("(?:an[eé]l|c[ií]rculo) m[aá]gico|am"), "AM"],
  [re("pontos? baix[ií]ssimos?|p\\.?bx|pbxs"), "pbx"],
  [re("meios? pontos? altos?|meio p\\.?a|mpas?"), "mpa"],
  [re("pontos? altos? duplos?|pads?"), "pad"],
  [re("pontos? altos?|pas?"), "pa"],
  [re("pontos? baixos?|pbs?"), "pb"],
  [re("correntinhas?|correntes?|corrs?"), "corr"],
  [re("aumentos?|aumentar|aumentando|aumenta|aumente|aum"), "aum"],
  [re("diminuiç(?:ão|ões)|diminuic(?:ao|oes)|diminuir|diminuindo|diminui|diminua|dim"), "dim"],
  [re("(?:(?:pegando |s[oó] )*(?:na |nas |em |pela )?(?:al[çc]as?|la[çc]adas?) (?:de |da )?tr[aá]s|blo)"), "BLO"],
  [re("(?:(?:pegando |s[oó] )*(?:na |nas |em |pela )?(?:al[çc]as?|la[çc]adas?) (?:da |de )?frente|flo)"), "FLO"],
];

const PONTO = "pbx|pb|mpa|pad|pa|corr|aum|dim";
const TEM_PONTO = new RegExp(L + "(?:" + PONTO + "|AM|BLO|FLO)" + R, "u");
const FIM_DA_VOLTA =
  "(?:at[eé] (?:o )?(?:final|fim|acabar|terminar)(?: d[ae] (?:carreira|volta))?|(?:em )?(?:toda a volta|a volta toda|a volta inteira|volta toda|toda volta))";

function numeros(s) {
  return s
    .replace(RE_ORDINAL, (_, o) => "carreira " + ORDINAIS[o.toLowerCase()])
    .replace(RE_DEZENA, (_, a, b) => String(NUMEROS[a.toLowerCase()] + NUMEROS[b.toLowerCase()]))
    .replace(RE_NUMERO, (m) => String(NUMEROS[m.toLowerCase()]))
    .replace(/(\d)(?=(?:pbx|pb|mpa|pad|pa|corr|aum|dim)(?!\p{L}))/giu, "$1 ");
}

function siglas(s) {
  for (const [r, v] of SIGLAS) s = s.replace(r, v);
  return s;
}

function marcadores(s) {
  return s
    .replace(/(?<![\p{L}\d])(\d+)\s*[ªaº°]\s*(?:carreira|carr|volta|rodada)\.?(?![\p{L}])/giu, "carreira $1")
    .replace(/(?<![\p{L}\d])(?:carreiras|carrs?|carreira|voltas|volta|rodadas|rodada)\.?\s*(?=\d)/giu, "carreira ")
    .replace(/^\s*[RVC]\s*(\d+)\s*(?:[-–a]\s*[RVC]?\s*(\d+)\s*)?:/iu, (_, a, b) => `carreira ${a}${b ? "-" + b : ""}:`);
}

/** Troca só as palavras por siglas, sem mexer na estrutura. */
export function trocarSiglas(s) {
  return siglas(numeros(s));
}

/* ---------- leitura dos pontos de uma carreira ---------- */

const VAZIAS = re(
  "faz|fazer|faça|faca|fazendo|fa[çc]o|com|e|mais|de|do|da|depois|ent[aã]o|a[ií]|agora|em seguida|vou|vai|s[oó]|no|na|nos|nas|a|o|os|as|em|tudo|por|para|comece|come[çc]a|come[çc]ando|inicia|inicie|dentro|dele|sem aum|normal|trabalhe|trabalhar|repete|repetindo|seguindo|coloca",
  "iuy",
);

function lerTokens(texto) {
  const tokens = [];
  let resto = texto.trim();
  let sobrou = false;
  let contagem = null;

  const regras = [
    [new RegExp(`^\\(\\s*(\\d+)\\s*(?:pts?|pontos?|${PONTO})?\\s*\\)\\s*\\.?$`, "iu"), (m) => { contagem = +m[1]; }],
    [/^\(\s*(?:x\s*(\d+)|(\d+)\s*(?:x|vezes))\s*\)/iu, (m) => agrupar(tokens, +(m[1] || m[2]))],
    [/^[\[(*]\s*([^\[\]()*]+?)\s*[\])*]\s*(?:,?\s*(?:repete|repetir|repetindo|repita)?\s*(?:x\s*(\d+)|(\d+)\s*(?:x|vezes)))?/iu, (m) => {
      const dentro = lerTokens(m[1]);
      if (dentro.sobrou) sobrou = true;
      tokens.push({ t: "grupo", itens: dentro.tokens, x: +(m[2] || m[3] || 0) || null });
    }],
    [new RegExp(`^(?:repete|repetindo|repita|repetir)?(?: isso| tudo| a sequ[eê]ncia| essa sequ[eê]ncia)?\\s*(?:por |x\\s*)?(\\d+)\\s*(?:x|vezes)${R}`, "iu"), (m) => agrupar(tokens, +m[1])],
    [/^x\s*(\d+)(?!\d)/iu, (m) => agrupar(tokens, +m[1])],
    [new RegExp(`^(?:repete|repetindo|repita|repetir|intercalando)?(?: isso| tudo| a sequ[eê]ncia| assim)?\\s*${FIM_DA_VOLTA}`, "iu"), () => agrupar(tokens, "fim")],
    [/^(?:repete|repetindo|repita|intercalando)(?: isso| tudo| a sequ[eê]ncia| assim)(?![\p{L}])/iu, () => agrupar(tokens, "fim")],
    [new RegExp(`^(?:fech(?:ar|a|e|ando)|termin(?:ar|a|e)|un(?:ir|a|e))(?: a (?:carreira|volta))?(?: com)?(?: 1)? pbx(?: no (?:1|primeiro) (?:ponto|pt))?${R}`, "iu"), () => tokens.push({ t: "fechar" })],
    [/^(?:vir(?:ar|a|e|ando))(?: o trabalho)?(?![\p{L}])/iu, () => tokens.push({ t: "virar" })],
    [new RegExp(`^(\\d+) corr (?:para|pra) (?:subir|virar)${R}`, "iu"), (m) => tokens.push({ t: "subir", n: +m[1] })],
    [/^(?:pul(?:ar|a|e|ando))\s+(\d+)(?:\s+(?:pontos?|pts?))?(?![\p{L}\d])/iu, (m) => tokens.push({ t: "pular", n: +m[1] })],
    [/^(?:1 )?AM(?![\p{L}])/u, () => tokens.push({ t: "am" })],
    [/^(BLO|FLO)(?![\p{L}])/u, (m) => tokens.push({ t: "alca", v: m[1] })],
    [new RegExp(`^(?:(\\d+)\\s*)?(${PONTO})\\s+(?:em|para|sobre)\\s+(?:todos|todas|tudo|cada)(?:\\s+(?:os|as|1))?(?:\\s+(?:pontos?|pts?|corr))?(?:\\s+(?:da|de) (?:base|carreira|volta|carreira anterior))?${R}`, "iu"),
      (m) => tokens.push({ t: "todos", p: m[2], n: +(m[1] || 1) })],
    [new RegExp(`^(\\d+)\\s*(pb|mpa|pad|pa) (?:no|em 1|num) (?:mesmo )?(?:ponto|pt)${R}`, "iu"), (m) => tokens.push({ t: "mesmo", n: +m[1], p: m[2] })],
    [new RegExp(`^(\\d+)\\s*(${PONTO})${R}`, "u"), (m) => tokens.push({ t: "p", n: +m[1], p: m[2] })],
    [new RegExp(`^(${PONTO})\\s+${FIM_DA_VOLTA}`, "iu"), (m) => tokens.push({ t: "todos", p: m[1], n: 1 })],
    [new RegExp(`^(aum|dim)${R}`, "u"), (m) => tokens.push({ t: "p", n: 1, p: m[1] })],
  ];

  while (resto) {
    const limpo = resto.replace(/^[\s,.:+–-]+/u, "");
    if (limpo !== resto) { resto = limpo; continue; }
    let achou = false;
    for (const [r, f] of regras) {
      const m = r.exec(resto);
      if (m && m[0]) { f(m); resto = resto.slice(m[0].length); achou = true; break; }
    }
    if (achou) continue;
    VAZIAS.lastIndex = 0;
    const v = VAZIAS.exec(resto);
    if (v && v[0]) { resto = resto.slice(v[0].length); continue; }
    sobrou = true;
    resto = resto.replace(/^(?:[\p{L}\d]+|.)/u, "");
  }
  return { tokens, sobrou, contagem };
}

// Junta os pontos soltos lidos até aqui em um grupo repetido.
function agrupar(tokens, x) {
  const ultimo = tokens[tokens.length - 1];
  if (ultimo?.t === "grupo" && !ultimo.x) { ultimo.x = x; return; }
  let i = tokens.length;
  while (i > 0 && ["p", "mesmo", "pular"].includes(tokens[i - 1].t)) i--;
  const itens = tokens.splice(i);
  if (itens.length) tokens.push({ t: "grupo", itens, x });
}

/** Quantos pontos da carreira anterior são usados e quantos são criados. */
function conta(tokens) {
  let usa = 0, cria = 0, certo = true;
  for (const k of tokens) {
    if (k.t === "p") {
      if (k.p === "aum") { usa += k.n; cria += 2 * k.n; }
      else if (k.p === "dim") { usa += 2 * k.n; cria += k.n; }
      else if (k.p === "corr" || k.p === "pbx") certo = false;
      else { usa += k.n; cria += k.n; }
    } else if (k.t === "pular") usa += k.n;
    else if (k.t === "mesmo") { usa += 1; cria += k.n; }
    else if (k.t === "grupo") {
      const d = conta(k.itens);
      if (!d.certo || typeof k.x !== "number") certo = false;
      else { usa += d.usa * k.x; cria += d.cria * k.x; }
    } else if (k.t === "todos") certo = false;
  }
  return { usa, cria, certo };
}

function escrever(tokens) {
  const temAM = tokens.some((k) => k.t === "am");
  const partes = [];
  // "3 corr" logo no começo vem depois do anel, não dentro da conta dele
  let amUsado = temAM && tokens.find((k) => k.t === "p" || k.t === "grupo")?.p === "corr";
  if (amUsado) partes.push("AM");
  for (const k of tokens) {
    if (k.t === "am") continue;
    let s = "";
    if (k.t === "p") s = `${k.n} ${k.p}`;
    else if (k.t === "grupo") {
      const d = escrever(k.itens);
      s = k.x === "fim" ? `[${d}] até o fim` : k.x ? `[${d}] x${k.x}` : `[${d}]`;
    } else if (k.t === "todos") s = `${k.n} ${k.p} em cada pt`;
    else if (k.t === "mesmo") s = `${k.n} ${k.p} no mesmo pt`;
    else if (k.t === "pular") s = `pular ${k.n} pt${k.n > 1 ? "s" : ""}`;
    else if (k.t === "fechar") s = "fechar com pbx";
    else if (k.t === "virar") s = "virar";
    else if (k.t === "subir") s = `${k.n} corr para subir`;
    else if (k.t === "alca") {
      if (partes.length) { partes[partes.length - 1] += ` em ${k.v}`; continue; }
      s = `em ${k.v}`;
    }
    if (temAM && !amUsado && (k.t === "p" || k.t === "grupo")) { s += " no AM"; amUsado = true; }
    partes.push(s);
  }
  if (temAM && !amUsado) partes.unshift("AM");
  return partes.join(", ");
}

/** Resolve "em todos" e "até o fim" usando o total da carreira anterior. */
function resolver(tokens, anterior, rotulo, avisos) {
  const temAM = tokens.some((k) => k.t === "am");
  let out = tokens.map((k) => {
    if (k.t === "todos" && anterior) {
      if (k.p === "aum") return { t: "p", n: anterior, p: "aum" };
      if (k.p === "dim") return anterior % 2 ? k : { t: "p", n: anterior / 2, p: "dim" };
      if (k.n === 1) return { t: "p", n: anterior, p: k.p };
      if (k.n === 2 && k.p === "pb") return { t: "p", n: anterior, p: "aum" };
    }
    if (k.t === "grupo" && k.x === "fim" && anterior) {
      const d = conta(k.itens);
      if (d.certo && d.usa && anterior % d.usa === 0) return { ...k, x: anterior / d.usa };
      if (d.certo && d.usa) avisos.push(`${rotulo}: a sequência usa ${d.usa} pontos e não cabe certinho em ${anterior}.`);
    }
    return k;
  });
  // "1 pb e 1 aumento" sobre 12 pontos quase sempre quer dizer "repetindo até o fim".
  const pontos = out.filter((k) => ["p", "mesmo", "pular"].includes(k.t));
  if (!temAM && anterior && pontos.length > 1 && !out.some((k) => k.t === "grupo" || k.t === "todos")) {
    const d = conta(pontos);
    if (d.certo && d.usa < anterior && anterior % d.usa === 0 && pontos.some((k) => k.p === "aum" || k.p === "dim")) {
      const i = out.indexOf(pontos[0]);
      out = out.filter((k) => !pontos.includes(k));
      out.splice(i, 0, { t: "grupo", itens: pontos, x: anterior / d.usa });
      avisos.push(`${rotulo}: completei a repetição x${anterior / d.usa} para fechar a volta. Confira se era isso.`);
    }
  }
  return out;
}

/* ---------- separação do rascunho em carreiras ---------- */

const RE_FAIXA = /carreira (\d+)(?:\s*(?:at[eé](?: a| à)?|a|à|-|–)\s*(?:carreira )?(\d+))?(?!\d)/iu;
const RE_MARCA = new RegExp(
  L + `(?:(?:n[ao]s?|d[ao]s?|pela|e)\\s+)?(?:${RE_FAIXA.source}|(?:pr[oó]xima|outra) (?:carreira|volta|rodada)|(?:carreira|volta|rodada) seguinte)\\s*[:\\-–]?`,
  "giu",
);
const RE_POR_N = /(?:(?:por|durante|mais|faz(?:er)?|repete|repetir)\s+)*(?:mais\s+)?(\d+)\s+(?:carreiras|voltas|rodadas)(?: seguidas| iguais)?(?:\s+de(?![\p{L}]))?/iu;
const RE_SEM_AUM = /,?\s*(?:sem (?:fazer )?(?:nenhum )?(?:aum(?:entos?|entar)?|dim(?:inuir)?)(?: nem (?:aum\p{L}*|dim\p{L}*))?|retas?)(?![\p{L}])/iu;
const RE_QUEBRA = /(?:,\s*)?(?<![\p{L}])(?:e\s+)?(?:depois|em seguida|a seguir|logo ap[oó]s)(?: disso)?(?![\p{L}])/iu;

const temPonto = (s) => TEM_PONTO.test(siglas(s));

function separar(linha) {
  const marcas = [...linha.matchAll(RE_MARCA)].map((m) => ({
    i: m.index, f: m.index + m[0].length, de: m[1] ? +m[1] : null, ate: m[2] ? +m[2] : null, prox: !m[1],
  }));
  const soltos = (s) => s.split(RE_QUEBRA).map((x) => x.trim()).filter((x) => x && (temPonto(x) || RE_POR_N.test(x))).map((texto) => ({ texto }));
  if (!marcas.length) return soltos(linha);

  const out = [];
  const antes = linha.slice(0, marcas[0].i);
  const fim = linha.slice(marcas[marcas.length - 1].f);
  if (temPonto(fim)) {
    // "na carreira 2 faz ..." → a marca vem antes do conteúdo
    out.push(...soltos(antes));
    marcas.forEach((m, k) => {
      const texto = linha.slice(m.f, marcas[k + 1]?.i).replace(/^\s*(?:ser[aá]|é)?\s*/iu, "").replace(/[\s,]*(?:depois|e|a[ií])?[\s,]*$/iu, "");
      if (texto.trim()) out.push({ texto, de: m.de, ate: m.ate });
    });
  } else {
    // "aumenta em todos na carreira 2" → a marca vem depois
    let ini = 0;
    for (const m of marcas) {
      const partes = soltos(linha.slice(ini, m.i));
      if (partes.length) { Object.assign(partes[partes.length - 1], { de: m.de, ate: m.ate }); out.push(...partes); }
      ini = m.f;
    }
  }
  return out;
}

const RE_PRONTA = /^\s*Carr\.\s*(\d+)(?:\s*[-–a]\s*(\d+))?\s*:\s*(.+)$/iu;
const RE_NOTA = /^\s*(?:obs(?:erva[çc][aã]o)?|nota|dica|montagem|acabamento|base)\.?\s*:\s*\S/iu;
const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Formata um rascunho completo.
 * @returns {{texto: string, avisos: string[], agulha: string|null, carreiras: number}}
 */
export function formatar(rascunho) {
  const avisos = [];
  const saida = [];
  let anterior = null, ultima = 0, agulha = null, carreiras = 0;

  const emitir = (texto, de, ate, pronta) => {
    let corpo = siglas(pronta ? numeros(texto) : texto);
    const por = !ate && !pronta ? RE_POR_N.exec(corpo) : null;
    let tamanho = 1;
    if (por) { tamanho = +por[1]; corpo = corpo.replace(por[0], " "); }
    const reto = RE_SEM_AUM.test(corpo);
    if (reto) corpo = corpo.replace(RE_SEM_AUM, "");

    const numerada = de != null;
    de = de ?? ultima + 1;
    ate = ate ?? de + tamanho - 1;
    if (ate < de) ate = de;
    if (de <= ultima) avisos.push(`Carr. ${de}: esse número de carreira aparece fora de ordem ou repetido.`);
    else if (de > ultima + 1 && ultima) avisos.push(`Entre a Carr. ${ultima} e a Carr. ${de} falta alguma carreira.`);
    const rotulo = ate > de ? `Carr. ${de}-${ate}` : `Carr. ${de}`;

    let { tokens, sobrou, contagem } = lerTokens(corpo);
    // "7 carreiras de pb" ou "sem aumentos": um ponto em cada ponto
    if (!tokens.length) {
      const p = /(?<![\p{L}])(pb|mpa|pad|pa)(?![\p{L}])/u.exec(corpo);
      if (p || reto) { tokens = [{ t: "todos", p: p?.[1] || "pb", n: 1 }]; sobrou = false; }
    }

    // Correntinha inicial sem número é a base, não conta como carreira
    if (de === 1 && !pronta && !numerada && tokens.length && !sobrou && tokens[0].p === "corr" && tokens.every((k) => k.p === "corr" || k.t === "fechar")) {
      saida.push("Base: " + escrever(tokens));
      return;
    }

    const temAM = tokens.some((k) => k.t === "am");
    let total = null, linha;
    if (sobrou || !tokens.length) {
      // Tem palavras que não conheço: troco só as siglas e deixo a frase como foi escrita.
      linha = (pronta ? siglas(texto) : corpo).replace(/\(\s*\d+\s*\)\s*\.?\s*$/u, "").replace(/\s+/g, " ").replace(/^[\s,:-]+|[\s,.]+$/g, "");
      total = contagem;
    } else {
      const certos = resolver(tokens, anterior, rotulo, avisos);
      linha = escrever(certos);
      const c = conta(certos.filter((k) => !["fechar", "virar", "subir", "alca", "am"].includes(k.t)));
      if (c.certo && c.cria) {
        total = c.cria;
        if (!temAM && anterior && c.usa !== anterior) {
          avisos.push(`${rotulo}: a conta não fecha. Ela usa ${c.usa} pontos, mas a carreira anterior tem ${anterior}.`);
        }
        if (ate > de && c.usa !== c.cria) avisos.push(`${rotulo}: tem aumento ou diminuição, então não dá para repetir igual em várias carreiras.`);
      }
      if (contagem !== null) {
        if (total !== null && total !== contagem) avisos.push(`${rotulo}: você anotou (${contagem}), mas a conta dá ${total}. Mantive o seu número.`);
        total = contagem;
      }
    }
    saida.push(`${rotulo}: ${linha}${total !== null ? ` (${total})` : ""}`);
    anterior = total;
    ultima = ate;
    carreiras += ate - de + 1;
  };

  for (const bruta of rascunho.replace(/\r/g, "").split("\n")) {
    const linha = bruta.trim();
    if (!linha) { if (saida.length && saida[saida.length - 1] !== "") saida.push(""); continue; }

    const ag = /agulha\s*(?:de|n[º°o.]*|:)?\s*(\d+(?:[.,]\d+)?)\s*(?:mm)?/iu.exec(linha);
    if (ag) agulha = ag[1].replace(",", ".");

    if (linha.startsWith("#")) {
      saida.push("# " + maiuscula(linha.replace(/^#+\s*/, "")));
      anterior = null; ultima = 0;
      continue;
    }
    if (RE_NOTA.test(linha)) { saida.push(linha); continue; }
    const pronta = RE_PRONTA.exec(linha);
    if (pronta) { emitir(pronta[3], +pronta[1], pronta[2] ? +pronta[2] : null, true); continue; }

    const normal = marcadores(numeros(linha));
    const temMarca = new RegExp(RE_MARCA.source, "iu").test(normal);
    if (!temPonto(normal) && !RE_POR_N.test(normal)) {
      // Linha sem pontos: título de parte ou observação
      const titulo = linha.replace(/:$/, "");
      if (!temMarca && !/[\d.,;]/.test(titulo) && titulo.split(/\s+/).length <= 3) {
        saida.push("# " + maiuscula(titulo));
        anterior = null; ultima = 0;
      } else saida.push("Obs: " + maiuscula(linha));
      continue;
    }
    for (const frase of normal.split(/(?<!\d)\.\s+|(?<=\d)\.\s+(?=\p{L})|\.$|;/u)) {
      if (!frase?.trim()) continue;
      const partes = separar(frase);
      if (!partes.length) saida.push("Obs: " + maiuscula(frase.trim()));
      for (const p of partes) {
        // "fecha com pbx" solto pertence à carreira que acabou de ser escrita
        const tk = lerTokens(siglas(p.texto));
        const ultimaLinha = saida[saida.length - 1];
        if (!p.de && tk.tokens.length && tk.tokens.every((k) => k.t === "fechar" || k.t === "virar") && /^Carr\./.test(ultimaLinha || "")) {
          saida[saida.length - 1] = ultimaLinha.replace(/( \(\d+\))?$/, (c) => `, ${escrever(tk.tokens)}${c}`);
        } else emitir(p.texto, p.de, p.ate, false);
      }
    }
  }
  while (saida[saida.length - 1] === "") saida.pop();
  return { texto: saida.join("\n"), avisos: [...new Set(avisos)], agulha, carreiras };
}

/* ---------- leitura da receita pronta ---------- */

/** Divide o texto em blocos para mostrar e em passos (uma carreira cada) para o contador. */
export function lerReceita(texto) {
  const blocos = [], passos = [];
  let parte = "";
  for (const linha of (texto || "").split("\n")) {
    const s = linha.trim();
    if (!s) continue;
    if (s.startsWith("#")) { parte = s.replace(/^#+\s*/, ""); blocos.push({ tipo: "parte", texto: parte }); continue; }
    const m = RE_PRONTA.exec(s);
    if (!m) { blocos.push({ tipo: "nota", texto: s }); continue; }
    const de = +m[1], ate = Math.min(Math.max(de, +(m[2] || de)), de + 499);
    const c = /\s*\(([^()]*\d[^()]*)\)\s*\.?$/u.exec(m[3]);
    const corpo = c ? m[3].slice(0, c.index) : m[3];
    const bloco = {
      tipo: "carreira", de, ate, texto: corpo, total: c ? c[1] : null, inicio: passos.length,
      motivo: +(/[\])]\s*x\s*(\d+)/iu.exec(corpo)?.[1] || 0), parte,
    };
    blocos.push(bloco);
    for (let n = de; n <= ate; n++) passos.push({ n, bloco: blocos.length - 1, parte, motivo: bloco.motivo });
    bloco.fim = passos.length;
  }
  return { blocos, passos };
}

/** Lista de materiais deduzida da receita. */
export function materiaisAutomaticos({ fio, agulha, categoria, texto }) {
  const t = `${texto || ""}`.toLowerCase();
  const amigurumi = categoria === "amigurumi";
  const lista = [];
  lista.push(fio ? `Fio ${fio.replace(/^fio\s+/i, "")}` : "Fio de sua preferência");
  lista.push(agulha ? `Agulha de crochê ${String(agulha).replace(".", ",")} mm` : "Agulha de crochê indicada no rótulo do fio");
  if (amigurumi || /\bno am\b/.test(t)) lista.push("Marcador de pontos");
  if (amigurumi || /ench|recheio/.test(t)) lista.push("Fibra siliconada para enchimento");
  if (/olho/.test(t)) lista.push("Olhos com trava ou linha para bordar");
  if (/bot[aã]o|bot[oõ]es/.test(t)) lista.push("Botões");
  if (/z[ií]per/.test(t)) lista.push("Zíper");
  lista.push("Tesoura", "Agulha de tapeçaria para arremates");
  return lista;
}

const NOMES = {
  AM: "anel mágico", corr: "corrente", pbx: "ponto baixíssimo", pb: "ponto baixo", mpa: "meio ponto alto", pa: "ponto alto",
  pad: "ponto alto duplo", aum: "aumento (2 pontos no mesmo ponto)", dim: "diminuição (2 pontos fechados juntos)",
  BLO: "só na alça de trás", FLO: "só na alça da frente", pt: "ponto", pts: "pontos", esp: "espaço",
};
export function legenda(texto) {
  return Object.entries(NOMES).filter(([k]) => new RegExp(L + k + R, "u").test(texto || ""));
}

/** Receita completa em texto, pronta para copiar ou enviar. */
export function exportarTexto(r) {
  const l = [r.nome.toUpperCase(), ""];
  l.push(`Nível: ${r.nivel}`);
  if (r.fio) l.push(`Fio: ${r.fio}`);
  if (r.agulha) l.push(`Agulha: ${String(r.agulha).replace(".", ",")} mm`);
  if (r.materiais?.length) l.push("", "MATERIAIS", ...r.materiais.map((m) => `- ${m}`));
  const s = legenda(r.texto);
  if (s.length) l.push("", "SIGLAS", ...s.map(([k, v]) => `${k} = ${v}`));
  l.push("", "RECEITA", r.texto.replace(/^#\s*(.+)$/gm, (_, t) => `\n${t.toUpperCase()}`).trim(), "");
  if (r.autoria) l.push(`Autoria: ${r.autoria}`);
  if (r.credito) l.push(`Fonte: ${r.credito}`);
  if (r.fonte?.nome) l.push(`Inspiração: ${r.fonte.nome}${r.url ? ` — ${r.url}` : ""}`);
  l.push("Confira a receita fazendo uma amostra antes da peça inteira.", "Organizada no Fiozary, por Robin Bug (@eusourobinbug)");
  return l.join("\n");
}

/* ---------- tradutor EUA <-> BR ---------- */

const EN_BR = [
  [/\b(?:magic (?:ring|circle)|mr|mc)\b/gi, "AM"],
  [/\b(?:sl ?st|slip stitch(?:es)?|ss)\b/gi, "pbx"],
  [/\b(?:hdc|half double crochets?)\b/gi, "mpa"],
  [/\b(?:tr|treble(?: crochets?)?)\b/gi, "pad"],
  [/\b(?:sc2tog|dec|inv ?dec|decrease)\b/gi, "dim"],
  [/\bdc2tog\b/gi, "2 pa fechados juntos"],
  [/\b(?:inc|increase)\b/gi, "aum"],
  [/\b(?:sc|single crochets?)\b/gi, "pb"],
  [/\b(?:dc|double crochets?)\b/gi, "pa"],
  [/\b(?:chs?|chains?)[ -]?(\d+)\b/gi, "$1 corr"],
  [/\b(?:chs?|chains?)\b/gi, "corr"],
  [/\b(?:rnds?|rounds?|rows?)\s*(\d+)/gi, "Carr. $1"],
  [/\bin each st(?:itch)?(?: around| across)?\b/gi, "em cada pt"],
  [/\b(?:sts|stitches)\b/gi, "pts"], [/\b(?:st|stitch)\b/gi, "pt"],
  [/\b(?:sk|skip)\b/gi, "pular"], [/\bturn\b/gi, "virar"], [/\bjoin\b/gi, "fechar"], [/\bfasten off\b/gi, "arrematar"],
  [/\brepeat\b/gi, "repetir"], [/\baround\b/gi, "em toda a volta"], [/\binto\b|\bin\b/gi, "em"], [/\bwith\b/gi, "com"],
  [/\band\b/gi, "e"], [/\bnext\b/gi, "próximo"], [/\bspace\b|\bsp\b/gi, "esp"], [/\b(\d+) times\b/gi, "x$1"],
  [/\bem AM\b/g, "no AM"],
];
const BR_EN = [
  [/(?<!\p{L})Carr(?:eira)?\.?\s*(\d+)/giu, "Rnd $1"], [/(?<!\p{L})no AM(?!\p{L})/gu, "in MR"], [/(?<!\p{L})AM(?!\p{L})/gu, "MR"],
  [/(?<!\p{L})pbx(?!\p{L})/giu, "sl st"], [/(?<!\p{L})mpa(?!\p{L})/giu, "hdc"], [/(?<!\p{L})pad(?!\p{L})/giu, "tr"],
  [/(?<!\p{L})pb(?!\p{L})/giu, "sc"], [/(?<!\p{L})pa(?!\p{L})/giu, "dc"], [/(\d+)\s*corr(?!\p{L})/giu, "ch $1"],
  [/(?<!\p{L})corr(?!\p{L})/giu, "ch"], [/(?<!\p{L})aum(?!\p{L})/giu, "inc"], [/(?<!\p{L})dim(?!\p{L})/giu, "dec"],
  [/em cada pt(?!\p{L})/giu, "in each st"], [/até o fim/giu, "around"], [/fechar com/giu, "join with"], [/(?<!\p{L})pular/giu, "skip"],
  [/(?<!\p{L})virar(?!\p{L})/giu, "turn"], [/(?<!\p{L})pts(?!\p{L})/giu, "sts"], [/(?<!\p{L})pt(?!\p{L})/giu, "st"],
  [/arrematar?/giu, "fasten off"], [/(?<!\p{L})e(?!\p{L})/giu, "and"], [/(?<!\p{L})em(?!\p{L})/giu, "in"],
];
export function traduzir(texto, sentido) {
  let s = texto;
  if (sentido === "en-br") {
    for (const [r, v] of EN_BR) s = s.replace(r, v);
    return s
      .replace(/\[\s*(\d+)(?:\s*pts?)?\s*\]/g, "($1)")
      .replace(/\(([^()]*(?:pb|pa|aum|dim|corr|mpa)[^()]*)\)\s*(?:x|\*)?\s*(\d+)(?:\s*x)?/gi, (_, a, n) => `[${a.replace(/(^|,\s*)(?=(?:pb|pa|mpa|pad|aum|dim)\b)/g, "$11 ")}] x${n}`);
  }
  for (const [r, v] of BR_EN) s = s.replace(r, v);
  return s;
}
