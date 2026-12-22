// Tipos de peça do banco. A ordem importa: a primeira regra que combinar com o nome vence.
export const semAcento = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const TIPOS = [
  { id: "amigurumi", nome: "Amigurumi e bonecos" },
  { id: "roupas", nome: "Roupas" },
  { id: "praia", nome: "Praia" },
  { id: "acessorios", nome: "Gorros, golas e acessórios" },
  { id: "bolsas", nome: "Bolsas" },
  { id: "bebe", nome: "Bebê e criança" },
  { id: "mantas", nome: "Mantas e colchas" },
  { id: "tapetes", nome: "Tapetes" },
  { id: "mesa", nome: "Mesa e cozinha" },
  { id: "almofadas", nome: "Almofadas" },
  { id: "squares", nome: "Squares, flores e barrados" },
  { id: "decoracao", nome: "Decoração" },
  { id: "outros", nome: "Outras peças" },
];

const REGRAS = [
  ["bebe", /\bbebe|\bbaby\b|nascid|maternidade|infantil|naninha|chocalho|babador|mobile\b|prematuro|sapatinho|luvinha|enxoval|berco/],
  ["praia", /biquini|\bmaio\b|saida (de|da)? ?(praia|piscina)|\bsaida\b|sunga|praia/],
  ["bolsas", /bolsa|bolsinha|clutch|cluch|carteira|mochila|sacola|ecobag|pochete|necessaire|wayuu|porta-moeda|\bbag\b|\btote\b|nicho para celular|estojo/],
  ["almofadas", /almofad|\bpuff?s?\b|encosto/],
  ["mantas", /\bmantas?\b|colcha|peseira|cobre.?leito|\bcobertor/],
  ["tapetes", /tapet|passadeira|capacho|banheiro/],
  ["mesa", /sousplat|trilho|caminho de mesa|\bcaminho\b|centro de mesa|\bcentro\b|jogo americano|toalh|pano de prato|\bpanos?\b|paninho|porta.?copo|descanso|bandeja|cozinha|bate.?mao|puxa.?saco|guardanapo|pegador|barradinho|\bmesa\b|capa de (garrafa|copo|pote|caneca|lata)|porta.?(garraf|talher)|lugar americano|cobre bolo|disquinho|cobre potes|mug rug|fruteira|toalh|tolha/],
  ["roupas", /vestid|blus|cropped|\bsaia\b|minissaia|blazer|frente unica|manga|topdown|regat|casac|casaq|colet|\bbata|cardig|\btop\b|\bbody\b|quimono|kimono|calca|poncho|\bshorts?\b|macac|macaq|jardineira|bermuda|bolero|tunica|camis|sueter|sobretudo|bustie|pelerine|ciganinha|lingerie|jaqueta|conjunto|plus size|\bplus\b|bralette|hot pant|avental|sutia|trench|pijama|croppe/],
  ["acessorios", /cachecol|\bgolas?\b|gorro|touca|\btoca\b|xale|chapeu|bucket|tiara|colar\b|maxicolar|brinco|pulseir|bandana|boina|\bfaixa|scrunchie|presilha|\bcinto|echarpe|lenco|\bluva|meia\b|meias\b|sapatilha|pantufa|polaina|\bbone\b|estola|turbante|\banel\b|porta.?oculos|headband|viseira|prendedor|balaclava|mangas\b|sandalia|coroa|headpiece|protetor de orelha|\bfivela/],
  ["squares", /\bsquare|\bflor\b|\bflores\b|barrado|\bbico\b|motivo|ponteira|aplique|mandala|\bfolha\b|hexagono/],
  ["decoracao", /cesto|cestinh|\bcesta|cachepo|cachepot|porta|enfeite|flamula|bandeir|varal|guirlanda|vaso|quadro|painel|suporte|hanger|luminaria|cabideiro|bastidor|cortina|filtro dos sonhos|sache|\bcapa|cordao|chaveiro|marcador|arvore|bola|\bnatal|organizador|banquinho|cadeira|bota de|decora|abobora|arranjo|suculenta|cruz\b|embalagem|moldura|minicesta|pendurar|saquinho|cabide|\bplant|\bkit\b|serpentina|estrela|\bcoracao/],
];

/** Descobre o tipo da peça pelo nome em português. */
export const tipoDe = (nome, amigurumi = false) => {
  if (amigurumi) return "amigurumi";
  const s = semAcento(nome);
  if (/amigurumi|\bbonec|bonequinh|\bgnomos?\b|pelucia|\bmini\b/.test(s) && !/bolsa|manta|tapete|saia|vestido|cesto|bag\b|cachepo/.test(s)) return "amigurumi";
  if (/^(abelha|aranha|baleia|bailarina|boneco|borboleta|brinquedo|bruxinha|cacto|cardeal|cauda|coelh[oa]|coelhinho|cogumelo|coruja|duende|elfo|ervilhas|fantasminha|flamingo|galinha|gaio|girafa|girassol feliz|horta de brinquedo|joaninha|leao|macaco|mamae noel|milho|ovelhinha|ovos?|panda|papai noel|passarinho|pato|peru|pintinho|polvo|porquinh[oa]|quebra-nozes|rena|sapo|tartaruga|tigre|trevo|urso|vaca|aguia|alce|biscoito|boliche|frankenstein)\b/.test(s) && !/pendurar/.test(s)) return "amigurumi";
  return REGRAS.find(([, re]) => re.test(s))?.[0] || "outros";
};

/** Palavras da busca, sem acento e sem plural: "tapetes ovais" acha "Tapete Oval". A ordem não importa. */
export const palavras = (busca) => semAcento(busca).split(/[^a-z0-9]+/).filter((p) => p && !/^(de|da|do|em|com|para|e)$/.test(p))
  .map((p) => (p.length > 4 ? p.replace(/(oes|aes)$/, "").replace(/([aeo])is$/, "$1").replace(/s$/, "") : p));
/** Texto onde a busca procura: só letras e números, com um espaço antes de cada palavra. */
export const chaveDe = (texto) => " " + semAcento(texto).replace(/[^a-z0-9]+/g, " ").trim();
/** Palavras curtas só valem no começo de uma palavra. */
export const acha = (chave, ps) => ps.every((p) => chave.includes(" " + p) || (p.length > 3 && chave.includes(p)));
