import { useState } from "react";
import { ArrowLeft, ClipboardPaste, Copy, ImagePlus, X } from "lucide-react";
import { lerResposta, PEDIDO } from "../foto.js";
import { copiar, reduzirFoto } from "../loja.js";

export const ERROS = {
  "nao-croche": "Não encontrei uma peça de crochê nessa foto. Tente outra, com a peça inteira e boa luz.",
  formato: "A resposta não veio em formato de receita. Confira se copiou a resposta inteira e tente de novo.",
};

export default function Foto({ ir, novaReceita, avisar }) {
  const [foto, setFoto] = useState("");
  const [erro, setErro] = useState("");
  const [colada, setColada] = useState("");

  const escolher = async (e) => {
    const arq = e.target.files[0];
    e.target.value = "";
    if (!arq) return;
    setErro("");
    try { setFoto(await reduzirFoto(arq)); } catch { setErro("Não consegui abrir essa imagem. Tente uma foto JPG ou PNG."); }
  };
  const usarColada = () => {
    try { novaReceita({ ...lerResposta(colada).receita, foto }); } catch (e) { setErro(ERROS[e.message] || ERROS.formato); }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => ir("inicio")} aria-label="Voltar" className="grid size-11 flex-none place-items-center rounded-full hover:bg-linho"><ArrowLeft /></button>
        <h1 className="text-3xl">Receita pela foto</h1>
      </div>
      <p className="mt-3 text-lg">Nesta versão, o Fiozary não lê a foto sozinho. Ele prepara um pedido pronto para você usar em um assistente de IA da sua escolha e monta a receita a partir da resposta.</p>

      <section className="retalho mt-5 p-4 sm:p-6">
        {foto ? (
          <div className="relative overflow-hidden rounded-2xl bg-linho"><img src={foto} alt="Foto escolhida" className="mx-auto max-h-[46vh] object-contain" />
            <button type="button" aria-label="Tirar foto" onClick={() => setFoto("")} className="absolute top-2 right-2 grid size-11 place-items-center rounded-full bg-white"><X /></button></div>
        ) : (
          <label className="costura relative flex min-h-56 cursor-pointer flex-col items-center justify-center gap-3 rounded-[22px] bg-lavanda-claro p-6 text-center text-lavanda-forte focus-within:outline-3 focus-within:outline-lavanda-forte">
            <ImagePlus size={44} /><b className="font-titulo text-xl font-normal">Escolher ou tirar foto</b><span className="text-noite">De frente, com a peça inteira e boa luz. A foto fica no seu aparelho.</span>
            <input id="foto-receita" type="file" accept="image/*" className="sr-only" onChange={escolher} />
          </label>
        )}
        {erro && <p role="alert" className="mt-4 rounded-2xl bg-rosa-claro p-4 font-bold text-rosa-forte">{erro}</p>}
        <p className="mt-4 text-noite-suave">É uma sugestão: a foto não mostra a contagem exata nem o lado de trás. Faça uma amostra antes da peça inteira.</p>
      </section>

      <section className="retalho mt-5 p-4 sm:p-6">
        <h2 className="text-2xl">Pedir a leitura da foto</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Copie o pedido pronto.</li>
          <li>Cole em um assistente de IA da sua escolha e anexe a foto lá. Só envie a foto se você concordar com as regras daquele serviço.</li>
          <li>Copie a resposta e cole aqui embaixo.</li>
        </ol>
        <button type="button" className="botao mt-4" onClick={async () => avisar((await copiar(PEDIDO)) === false ? "Não consegui copiar neste navegador." : "Pedido copiado.")}><Copy size={18} />Copiar pedido</button>
        <label htmlFor="resposta" className="rotulo mt-4">Resposta do assistente</label>
        <textarea id="resposta" rows={5} className="campo" value={colada} onChange={(e) => setColada(e.target.value)} />
        <button type="button" className="botao botao-principal mt-3" disabled={!colada.trim()} onClick={usarColada}><ClipboardPaste size={18} />Montar receita</button>
      </section>
    </div>
  );
}
