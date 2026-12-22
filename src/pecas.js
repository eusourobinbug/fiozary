// Transforma a receita em partes desenháveis: cada carreira vira uma faixa com largura, altura e cor.
import { lerReceita } from "./formatador.js";
import { semAcento } from "./tipos.js";

const ALTURAS = [[/\bpad\b/, 2.8], [/\bpa\b|leque/, 2], [/\bmpa\b/, 1.5], [/\bpb\b|\baum\b|\bdim\b/, 1], [/\bpbx\b/, 0.45], [/\bcorr\b/, 1.6]];
export const CORES = {
  vermelh: "#c9493f", rosa: "#E07A5F", verde: "#6fa287", azul: "#5f86b3", amarel: "#eebf5f", mostarda: "#e8b765", laranja: "#e58a4a", marrom: "#8d6448",
  lavanda: "#a996bf", lilas: "#a996bf", rox: "#8a6fa8", preto: "#4a4c60", cinza: "#9a9cab", cru: "#e6d5b4", bege: "#dcc49c", branc: "#efe6d6",
};
const corEm = (t) => {
  const m = new RegExp("(?:\\bem|\\bfio|\\bcor|\\blinha|algodao|barbante(?: n. \\d+)?|la(?: media)?)\\s+(" + Object.keys(CORES).join("|") + ")").exec(semAcento(t || ""));
  return m && CORES[m[1]];
};
const padroes = ["#E07A5F", "#6fa287", "#a996bf", "#e8b765"];
const soma = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);

export function lerPecas(r) {
  const { blocos, passos } = lerReceita(r.texto);
  const pecas = [];
  const base0 = corEm("fio " + (r.fio || "")) || corEm(r.fio);
  let atual = null, ultimo = 0, base = 0, titulo = "", cor = base0 || padroes[soma(r.nome || "") % 4];
  for (const b of blocos) {
    if (b.tipo === "parte") { titulo = b.texto; const c = corEm(b.texto); if (c) cor = c; continue; }
    if (b.tipo === "nota") {
      const m = /^Base:\s*(\d+)\s*corr/i.exec(b.texto);
      if (m) { base = +m[1]; atual = null; }
      else if (/troque|mude|passe para/i.test(b.texto)) { const c = corEm(b.texto); if (c) cor = c; }
      continue;
    }
    if (!atual || b.de <= ultimo) {
      atual = { nome: titulo || r.nome || "Peça", parte0: titulo, reta: !!base, inicio: b.inicio, linhas: [] };
      atual.base = base; base = 0;
      pecas.push(atual);
    }
    ultimo = b.ate;
    const t = semAcento(b.texto), n = /^(\d+)(.*)$/.exec(b.total || ""), unidade = n?.[2].trim() || "";
    const antes = atual.linhas.at(-1)?.pontos;
    let pontos = n && !unidade ? +n[1] : /grupo/.test(unidade) ? +n[1] * 4 : antes || atual.base || (n ? +n[1] * 4 : 12);
    pontos = Math.min(Math.max(pontos, 1), 2000);
    const h = ALTURAS.find(([re]) => re.test(t.replace(/\d+/g, " ")))?.[1] || atual.linhas.at(-1)?.h || 1;
    for (let k = b.de; k <= b.ate; k++) {
      atual.linhas.push({ passo: b.inicio + k - b.de, n: k, pontos, h, cor, vaos: unidade ? +n[1] : 0, canto: /canto/.test(t), lado: /do outro lado/.test(t) ? +/^\d+/.exec(t)?.[0] : 0, motivo: b.motivo });
    }
  }
  const nome = semAcento(`${r.nome || ""} ${r.tipo || ""}`);
  if (pecas.length === 1) pecas[0].nome = r.nome || pecas[0].nome;
  for (const p of pecas) {
    p.fim = p.linhas.at(-1).passo + 1;
    const cresce = p.linhas.every((l, i) => !i || l.pontos >= p.linhas[i - 1].pontos), ls = p.linhas;
    const iguais = ls.filter((l, i) => i > 1 && l.pontos === ls[i - 1].pontos && l.pontos === ls[i - 2].pontos && !l.vaos).length;
    p.lado = ls[0].lado;
    p.forma = p.lado ? "oval" : p.reta && !(ls.length > 2 && ls[1].pontos > ls[0].pontos) ? "reta"
      : /xale/.test(nome) ? "corpo"
      : p.linhas.filter((l) => l.canto).length > ls.length / 3 ? "quadrada"
      : ls[0].pontos <= 40 && cresce && iguais <= Math.max(1, ls.length * 0.15) ? "disco" : ls[0].pontos > 40 ? "reta" : "corpo";
    p.cheia = p.forma === "corpo" && /amigurumi|ench|fibra/.test(semAcento(`${r.tipo || ""} ${r.categoria || ""} ${r.texto}`));
    p.rosto = p.cheia && /cabeca/.test(semAcento(p.nome + " " + (p.parte0 || "")));
    p.virada = p.forma === "corpo" && /cest|bolsa|ecobag|cachep|vaso|sapatinho|bolsas/.test(nome);
  }
  return { pecas, passos };
}
