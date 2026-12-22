// Número digitado pela pessoa ("1.234,56" ou "18") vira número; inválido vira 0.
export function num(v) {
  if (typeof v === "number") return v;
  const s = String(v ?? "").trim();
  const n = parseFloat(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Conta do preço: fio por gramas + horas + extras, com o lucro sobre o custo total. */
export function calcular({ fios, horas, valorHora, extras, margem }) {
  const custoFios = fios.reduce((a, f) => a + (num(f.gramas) ? (num(f.preco) / num(f.gramas)) * num(f.usadas) : 0), 0);
  const trabalho = num(horas) * num(valorHora);
  const custoExtras = extras.reduce((a, e) => a + num(e.valor), 0);
  const custo = custoFios + trabalho + custoExtras;
  const lucro = custo * (num(margem) / 100);
  return { custoFios, trabalho, custoExtras, custo, lucro, preco: custo + lucro };
}
