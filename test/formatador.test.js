import { test } from "node:test";
import assert from "node:assert/strict";
import { formatar, lerReceita, traduzir } from "../src/formatador.js";
import { BIBLIOTECA, RASCUNHO_EXEMPLO } from "../src/receitas.js";

const casos = {
  "exemplo do pedido": ["faz um anel magico com 6 pontos baixos depois aumenta em todos na carreira 2", ["Carr. 1: 6 pb no AM (6)", "Carr. 2: 6 aum (12)"]],
  "marca antes": ["Faça um anel mágico com seis pontos baixos, na carreira 2 aumenta em todos os pontos, na carreira 3 faz 1 ponto baixo e 1 aumento repetindo 6 vezes",
    ["Carr. 1: 6 pb no AM (6)", "Carr. 2: 6 aum (12)", "Carr. 3: [1 pb, 1 aum] x6 (18)"]],
  "ordinais e até o final": ["1ª carreira: AM com 8 pb\nsegunda carreira aumento em todos\n3a carr 1pb 1aum até o final", ["Carr. 1: 8 pb no AM (8)", "Carr. 2: 8 aum (16)", "Carr. 3: [1 pb, 1 aum] x8 (24)"]],
  "faixa": ["Carreira 1: 6 pb no AM. Carreira 2: 6 aum. Carreiras 3 a 5: um pb em cada ponto. Carreira 6: 6 dim", ["Carr. 1: 6 pb no AM (6)", "Carr. 2: 6 aum (12)", "Carr. 3-5: 12 pb (12)", "Carr. 6: 6 dim (6)"]],
  "por N carreiras": ["am com 6 pb\naumenta em todos\n12 pb por 4 carreiras\ndiminui em todos", ["Carr. 1: 6 pb no AM (6)", "Carr. 2: 6 aum (12)", "Carr. 3-6: 12 pb (12)", "Carr. 7: 6 dim (6)"]],
  "próxima carreira": ["anel magico com 6 pb, na próxima carreira 6 aumentos, na próxima carreira 1 pb e 1 aumento", ["Carr. 1: 6 pb no AM (6)", "Carr. 2: 6 aum (12)", "Carr. 3: [1 pb, 1 aum] x6 (18)"]],
  "fechar": ["anel mágico com 12 pontos altos e fecha com ponto baixíssimo", ["Carr. 1: 12 pa no AM, fechar com pbx (12)"]],
  "fechar solto": ["anel mágico com 12 pontos altos depois fecha com ponto baixíssimo", ["Carr. 1: 12 pa no AM, fechar com pbx (12)"]],
  "alça de trás": ["am com 6 pb\n6 pontos baixos na alça de trás", ["Carr. 1: 6 pb no AM (6)", "Carr. 2: 6 pb em BLO (6)"]],
  "correntes": ["20 correntinhas\nvira e faz um ponto baixo em cada corrente", ["Base: 20 corr", "Carr. 1: virar, 1 pb em cada pt"]],
  "partes": ["Corpo:\nam com 6 pb\nBraço\nam com 5 pb", ["# Corpo", "Carr. 1: 6 pb no AM (6)", "# Braço", "Carr. 1: 5 pb no AM (5)"]],
  "repetição entre parênteses": ["am com 6 pb. Depois 6 aumentos. Depois 1 pb, 1 aum (6x)", ["Carr. 1: 6 pb no AM (6)", "Carr. 2: 6 aum (12)", "Carr. 3: [1 pb, 1 aum] x6 (18)"]],
  "tudo grudado": ["carreira 1 am com 6 pb carreira 2 aumentos em todos carreira 3 um pb um aumento", ["Carr. 1: 6 pb no AM (6)", "Carr. 2: 6 aum (12)", "Carr. 3: [1 pb, 1 aum] x6 (18)"]],
  "estilo R1-R6": ["R1: 6pb no am\nR2: 6 aum (12)\nR3-R6: 12 pb", ["Carr. 1: 6 pb no AM (6)", "Carr. 2: 6 aum (12)", "Carr. 3-6: 12 pb (12)"]],
  "até a": ["am com 6 pb e na carreira 2 faz dois pontos baixos em cada ponto e da carreira 3 até a 6 faz ponto baixo em todos", ["Carr. 1: 6 pb no AM (6)", "Carr. 2: 6 aum (12)", "Carr. 3-6: 12 pb (12)"]],
  "observação": ["am com 6 pb\ncolocar o enchimento antes de fechar", ["Carr. 1: 6 pb no AM (6)", "Obs: Colocar o enchimento antes de fechar"]],
};
for (const [nome, [entrada, saida]] of Object.entries(casos)) {
  test(nome, () => assert.deepEqual(formatar(entrada).texto.split("\n"), saida));
}

test("rascunho de exemplo da tela fecha a conta", () => {
  const f = formatar(RASCUNHO_EXEMPLO);
  assert.deepEqual(f.texto.split("\n"), ["# Cabeça", "Carr. 1: 6 pb no AM (6)", "Carr. 2: 6 aum (12)", "Carr. 3: [1 pb, 1 aum] x6 (18)", "Carr. 4: [2 pb, 1 aum] x6 (24)", "Carr. 5-8: 24 pb (24)", "Carr. 9: [2 pb, 1 dim] x6 (18)"]);
  assert.deepEqual(f.avisos, []);
});
test("avisa conta errada", () => {
  assert.match(formatar("am com 6 pb\n[1 pb, 1 aum] x6").avisos[0], /usa 12 pontos, mas a carreira anterior tem 6/);
  assert.match(formatar("am com 6 pb (7)").avisos[0], /anotou \(7\)/);
});
test("detecta a agulha", () => assert.equal(formatar("usar agulha 2,5 mm\nam com 6 pb").agulha, "2.5"));
test("texto vazio não quebra", () => assert.equal(formatar("  \n ").texto, ""));

for (const r of BIBLIOTECA) {
  test(`biblioteca: ${r.nome} formatada não muda e fecha a conta`, () => {
    const f = formatar(r.texto);
    assert.equal(f.texto, r.texto);
    assert.deepEqual(f.avisos, []);
  });
}
test("formatar duas vezes dá o mesmo", () => {
  for (const [e] of Object.values(casos)) { const a = formatar(e).texto; assert.equal(formatar(a).texto, a); }
});
test("faixa vira vários passos", () => {
  const { passos } = lerReceita("Carr. 1: 6 pb no AM (6)\nCarr. 2-4: 6 pb (6)\nCarr. 5: [1 pb, 1 aum] x3 (9)");
  assert.equal(passos.length, 5);
});
test("tradutor", () => {
  assert.equal(traduzir("Rnd 3: (sc, inc) x 6 [18]", "en-br"), "Carr. 3: [1 pb, 1 aum] x6 (18)");
  assert.equal(traduzir("Rnd 1: 6 sc in MR (6)", "en-br"), "Carr. 1: 6 pb no AM (6)");
  assert.equal(traduzir("Carr. 3: [1 pb, 1 aum] x6 (18)", "br-en"), "Rnd 3: [1 sc, 1 inc] x6 (18)");
});
test("preço", async () => {
  const { calcular } = await import("../src/preco.js");
  const c = calcular({ fios: [{ preco: "18", gramas: "100", usadas: "60" }], horas: "3", valorHora: "15", extras: [{ valor: "1,50" }, { valor: "4,50" }], margem: "30" });
  assert.equal(c.custo.toFixed(2), "61.80");
  assert.equal(c.preco.toFixed(2), "80.34");
});
