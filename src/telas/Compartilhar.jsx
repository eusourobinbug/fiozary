import { useEffect, useRef, useState } from "react";
import { Copy, Download, MessageCircle, Share2, X } from "lucide-react";
import { exportarTexto } from "../formatador.js";
import { baixar, copiar, nomeArquivo } from "../loja.js";

export function Compartilhar({ receita, texto = "Compartilhar", className = "" }) {
  const [aberto, setAberto] = useState(false);
  const [msg, setMsg] = useState("");
  const ref = useRef(null);
  useEffect(() => { if (aberto) ref.current?.showModal(); }, [aberto]);
  const saida = aberto ? exportarTexto(receita) : "";
  return (
    <>
      <button type="button" className={"botao " + className} onClick={() => { setMsg(""); setAberto(true); }}><Share2 size={18} />{texto}</button>
      {aberto && (
        <dialog ref={ref} onClose={() => setAberto(false)} onClick={(e) => e.target === ref.current && ref.current.close()} aria-label="Compartilhar receita"
          className="m-auto w-[min(94vw,34rem)] rounded-[22px] bg-creme p-5 text-noite backdrop:bg-noite/60">
          <div className="flex items-center justify-between"><h2 className="text-2xl">Compartilhar receita</h2>
            <button type="button" aria-label="Fechar" className="grid size-11 place-items-center rounded-full hover:bg-linho" onClick={() => ref.current.close()}><X /></button></div>
          <pre className="mt-3 max-h-[46vh] overflow-auto rounded-2xl border border-trama bg-white p-4 font-sans text-[15px] whitespace-pre-wrap">{saida}</pre>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="botao botao-principal flex-1" onClick={async () => setMsg((await copiar(saida)) ? "Receita copiada." : "Não consegui copiar. Selecione o texto e copie.")}><Copy size={18} />Copiar</button>
            <a className="botao flex-1" target="_blank" rel="noopener" href={"https://wa.me/?text=" + encodeURIComponent(saida)}><MessageCircle size={18} />WhatsApp</a>
            <button type="button" className="botao flex-1" onClick={async () => setMsg((await baixar(nomeArquivo(receita.nome) + ".txt", saida)) ? "Arquivo salvo." : "O arquivo não foi baixado. Use Copiar.")}><Download size={18} />Baixar</button>
          </div>
          <p role="status" className="mt-3 min-h-6 text-center font-bold text-salvia-forte">{msg}</p>
        </dialog>
      )}
    </>
  );
}
