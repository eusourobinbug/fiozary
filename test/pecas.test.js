import test from "node:test";
import assert from "node:assert/strict";
import { BIBLIOTECA } from "../src/receitas.js";
import { lerPecas } from "../src/pecas.js";

test("todo passo da receita aparece uma vez no desenho", () => {
  for (const r of BIBLIOTECA) {
    const { pecas, passos } = lerPecas(r);
    assert.deepEqual(pecas.flatMap((p) => p.linhas.map((l) => l.passo)), passos.map((_, i) => i), r.nome);
    for (const l of pecas.flatMap((p) => p.linhas)) assert.ok(l.pontos > 0 && l.h > 0, r.nome);
  }
});
test("biblioteca tem 29 próprias creditadas e 6 clássicas com fonte", () => {
  assert.equal(BIBLIOTECA.length, 35);
  assert.equal(BIBLIOTECA.filter((r) => r.origem === "fiozary").length, 29);
  assert.equal(BIBLIOTECA.filter((r) => r.origem === "classica").length, 6);
  for (const r of BIBLIOTECA) assert.ok(r.autoria || r.credito, r.nome);
});
test("receita sem carreiras não tem desenho", () => assert.equal(lerPecas({ texto: "só uma ideia" }).pecas.length, 0));
