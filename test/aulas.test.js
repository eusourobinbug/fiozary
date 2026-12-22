import test from "node:test";
import assert from "node:assert/strict";
import { AULAS, aulaDe, explicar } from "../src/aulas.js";
import { lerReceita } from "../src/formatador.js";
import { BIBLIOTECA } from "../src/receitas.js";

const exp = (t) => { const { blocos } = lerReceita(t); return explicar(blocos, blocos.findLastIndex((b) => b.tipo === "carreira")); };
test("carreira vira frase simples", () => {
  const e = exp("Carr. 1: 6 pb no AM (6)\nCarr. 2: 6 aum (12)\nCarr. 3: [1 pb, 1 aum] x6 (18)");
  assert.equal(e.passos[0].frase, "Repita 6 vezes esta sequência:");
  assert.deepEqual(e.passos[0].sub, ["Faça 1 ponto baixo no próximo ponto.", "Faça 1 aumento: 2 pontos baixos no mesmo ponto."]);
  assert.equal(e.conta, "No fim, conte: tem que dar 18 pontos."); assert.deepEqual(e.aulas, ["pb", "aum"]);
  assert.match(exp("Carr. 1: 12 pa no AM (12)\nCarr. 2: 12 aum (24)").passos[0].frase, /2 pontos altos/);
  assert.equal(exp("Base: 31 corr\nCarr. 1: 30 pb a partir da 2ª corr (30)").passos[0].frase, "Faça 31 correntinhas. Elas são a base.");
  assert.deepEqual(exp("Carr. 1: em cada lado 3 pa, em cada canto 2 pa, 2 corr, 2 pa (28)").passos.map((p) => p.frase), ["Em cada lado 3 pontos altos.", "Em cada canto 2 pontos altos, 2 correntinhas, 2 pontos altos."]);
});
test("nenhuma explicação sobra com sigla, e toda aula existe", () => {
  for (const r of BIBLIOTECA) {
    const { blocos } = lerReceita(r.texto);
    blocos.forEach((b, k) => {
      if (b.tipo !== "carreira") return;
      const e = explicar(blocos, k), frases = e.passos.flatMap((p) => [p.frase, ...(p.sub || [])]);
      assert.ok(frases.length, r.nome);
      for (const f of frases) assert.ok(!/(?<!\p{L})(pb|pa|mpa|pad|pbx|aum|dim|pts?|corr|BLO|FLO|AM)(?!\p{L})|undefined|ª correntinhas/u.test(f), `${r.nome}: ${f}`);
      for (const a of e.aulas) assert.ok(aulaDe(a), a);
    });
  }
});
test("aulas: cada passo tem frase, desenho e vídeo com id válido", () => {
  for (const a of AULAS) { assert.ok(a.passos.length >= 2 && a.dica && a.oque, a.id); if (a.video) assert.match(a.video, /^[\w-]{11}$/, a.id); for (const [f, c] of a.passos) assert.ok(f && (c.especial || c.em)); }
});
