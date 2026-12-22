import { CLASSICAS } from "./receitas-classicas.js";
import { PROPRIAS } from "./receitas-proprias.js";

// Biblioteca que já vem no app: receitas próprias do Fiozary e clássicas de domínio público, sempre com crédito.
export const BIBLIOTECA = [...PROPRIAS, ...CLASSICAS.map((r) => ({ ...r, origem: "classica" }))];

export const CATEGORIAS = [
  ["todas", "Todas"], ["squares", "Squares"], ["amigurumi", "Amigurumi"], ["decoracao", "Decoração"], ["vestuario", "Vestuário"], ["autorais", "Minhas autorais"],
];
export const NIVEIS = ["Iniciante", "Intermediário", "Avançado"];

export const RASCUNHO_EXEMPLO = `cabeça
faz um anel magico com 6 pontos baixos depois aumenta em todos na carreira 2
na terceira carreira faz um ponto baixo e um aumento repetindo 6 vezes
carreira 4: dois pontos baixos e um aumento até o final
depois 4 carreiras de ponto baixo sem aumentar
na carreira 9 dois pontos baixos e uma diminuição até o fim`;

// [sigla EUA, nome EUA, sigla BR, nome BR, como fazer]
export const TERMOS = [
  ["MR", "magic ring", "AM", "anel mágico", "Laçada ajustável que começa peças redondas sem deixar buraco no centro."],
  ["ch", "chain", "corr", "corrente", "Laçar o fio e puxar pela alça da agulha."],
  ["sl st", "slip stitch", "pbx", "ponto baixíssimo", "Inserir a agulha, laçar e puxar por tudo de uma vez. Fecha carreiras."],
  ["sc", "single crochet", "pb", "ponto baixo", "Inserir, puxar uma alça, laçar e fechar as 2 alças."],
  ["hdc", "half double crochet", "mpa", "meio ponto alto", "Laçar, inserir, puxar uma alça, laçar e fechar as 3 alças juntas."],
  ["dc", "double crochet", "pa", "ponto alto", "Laçar, inserir, puxar uma alça e fechar de 2 em 2, duas vezes."],
  ["tr", "treble crochet", "pad", "ponto alto duplo", "Laçar 2 vezes, inserir, puxar uma alça e fechar de 2 em 2, três vezes."],
  ["inc", "increase", "aum", "aumento", "Dois pontos no mesmo ponto da carreira anterior."],
  ["dec", "decrease", "dim", "diminuição", "Dois pontos fechados juntos, viram um só."],
  ["inv dec", "invisible decrease", "dim inv", "diminuição invisível", "Diminuição pegando só as alças da frente. Ideal em amigurumi."],
  ["BLO", "back loop only", "BLO", "só na alça de trás", "Pegar apenas a alça de trás do ponto. Forma um relevo."],
  ["FLO", "front loop only", "FLO", "só na alça da frente", "Pegar apenas a alça da frente do ponto."],
  ["FPdc", "front post double crochet", "pa rel frente", "ponto alto em relevo pela frente", "Ponto alto feito em volta da haste, pela frente."],
  ["BPdc", "back post double crochet", "pa rel trás", "ponto alto em relevo por trás", "Ponto alto feito em volta da haste, por trás."],
  ["st / sts", "stitch / stitches", "pt / pts", "ponto / pontos", "Cada ponto da carreira."],
  ["sp", "space", "esp", "espaço", "Vão formado por correntes entre os pontos."],
  ["sk", "skip", "pular", "pular", "Deixar o ponto sem trabalhar."],
  ["rnd", "round", "carr", "carreira circular", "Carreira trabalhada em volta."],
  ["row", "row", "carr", "carreira reta", "Carreira de ida e volta, virando o trabalho."],
  ["picot", "picot", "picô", "picô", "3 correntes fechadas com pbx na primeira. Acabamento de borda."],
  ["shell", "shell", "leque", "leque", "Vários pontos altos no mesmo ponto."],
  ["FO", "fasten off", "arrematar", "arrematar", "Cortar o fio e puxar pela última alça."],
  ["YO", "yarn over", "laç", "laçada", "Passar o fio sobre a agulha."],
];

// [mm, letra EUA, para que serve]
export const AGULHAS = [
  ["2,0", "não há", "Linhas finas e rendas"], ["2,25", "B-1", "Amigurumi miúdo"], ["2,5", "não há", "Amigurumi com fio tex 492"], ["2,75", "C-2", "Amigurumi"],
  ["3,0", "não há", "Amigurumi com fio mais cheio"], ["3,25", "D-3", "Roupas de verão"], ["3,5", "E-4", "Barbante nº 6"], ["3,75", "F-5", "Algodão médio"], ["4,0", "G-6", "Bolsas e barbante nº 8"],
  ["4,5", "7", "Lã média"], ["5,0", "H-8", "Mantas e cachecóis"], ["5,5", "I-9", "Lã grossa"], ["6,0", "J-10", "Fio de malha fino"], ["6,5", "K-10½", "Gorros grossos"],
  ["8,0", "L-11", "Fio de malha"], ["9,0", "M/N-13", "Cestos grandes"], ["10,0", "N/P-15", "Maxi crochê"],
];
