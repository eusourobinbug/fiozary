// Foto → receita sugerida, pelo caminho manual: a pessoa leva o pedido a um assistente de IA
// da escolha dela e cola a resposta aqui. O Fiozary não envia a foto para nenhum serviço.
import { formatar, lerReceita } from "./formatador.js";
import { NIVEIS } from "./receitas.js";

export const PEDIDO = `Você é uma crocheteira brasileira experiente que escreve receitas técnicas. Olhe a foto de uma peça de crochê e escreva uma receita original que chegue o mais perto possível dela.

Observe: formato, partes, tipo de ponto, número de carreiras visíveis, proporções, cores e acabamento. Quando a foto não mostrar algo (parte de trás, contagem exata), escolha o mais provável e diga isso em "duvidas".

Responda somente com um JSON, sem texto antes ou depois:
{"ehCroche": true, "nome": "nome curto da peça", "nivel": "Iniciante | Intermediário | Avançado", "categoria": "squares | amigurumi | decoracao | vestuario", "fio": "fio e cores", "agulha": "2.5", "materiais": ["..."], "pontos": ["ponto baixo", "..."], "duvidas": ["o que conferir"], "texto": "a receita"}
Se a foto não mostrar uma peça de crochê, responda {"ehCroche": false}.

Regras do campo "texto" (uma instrução por linha, separadas por \\n):
- "# Nome da parte" abre cada parte. A numeração recomeça em 1 em cada parte separada.
- "Base: 31 corr" quando a parte começa com correntinhas.
- "Carr. 1: 6 pb no AM (6)", "Carr. 2: 6 aum (12)", "Carr. 3: [1 pb, 1 aum] x6 (18)", "Carr. 7-12: 36 pb (36)", "Carr. 13: [4 pb, 1 dim] x6 (30)".
- Siglas brasileiras: AM, corr, pbx, pb, mpa, pa, pad, aum, dim, BLO, FLO, pt, pts.
- No fim de cada carreira, entre parênteses, o total de pontos. A conta precisa fechar com a carreira anterior.
- "Obs: ..." para enchimento, troca de cor, montagem e costura. Escreva todas as carreiras de todas as partes, até o arremate.`;

const texto = (v, max = 200) => (typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, max) : "");
const lista = (v) => (Array.isArray(v) ? v.map((x) => texto(x)).filter(Boolean).slice(0, 20) : []);

/** Lê a resposta (JSON, com ou sem texto em volta) e devolve uma receita segura para o editor. */
export function lerResposta(resposta) {
  let j;
  try { j = JSON.parse(resposta.slice(resposta.indexOf("{"), resposta.lastIndexOf("}") + 1)); } catch { throw new Error("formato"); }
  if (j.ehCroche === false) throw new Error("nao-croche");
  const bruto = texto(j.texto, 20000).replace(/\\n/g, "\n");
  const direto = lerReceita(bruto).passos.length > 0;
  const f = formatar(bruto);
  if (!direto && !f.carreiras) throw new Error("formato");
  return {
    receita: {
      nome: texto(j.nome, 80) || "Receita da foto", nivel: NIVEIS.includes(j.nivel) ? j.nivel : "Intermediário",
      categoria: ["squares", "amigurumi", "decoracao", "vestuario"].includes(j.categoria) ? j.categoria : "decoracao",
      fio: texto(j.fio, 120), agulha: texto(j.agulha, 10).replace(",", ".").replace(/[^\d.]/g, ""), materiais: lista(j.materiais), manual: lista(j.materiais).length > 0,
      texto: f.texto || bruto, duvidas: lista(j.duvidas), pontos: lista(j.pontos),
    },
    avisos: f.avisos,
  };
}

