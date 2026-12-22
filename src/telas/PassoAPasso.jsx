import { useMemo } from "react";
import { aulaDe, explicar, porExtenso } from "../aulas.js";
import { Aula } from "./Pontos.jsx";

const aviso = (t) => { const s = porExtenso(t.replace(/^Obs:\s*/i, "")); return s[0].toUpperCase() + s.slice(1); };

/** A carreira atual em palavras simples e, embaixo, a aula ilustrada de cada ponto que ela usa. */
export default function PassoAPasso({ blocos, ativo, passo, bloco, feitas, fim }) {
  const e = useMemo(() => (ativo >= 0 ? explicar(blocos, ativo) : null), [blocos, ativo]);
  const notas = useMemo(() => {
    const l = [];
    for (let i = ativo - 1; i >= 0 && blocos[i].tipo === "nota"; i--) if (!/^Base:/.test(blocos[i].texto)) l.unshift(blocos[i].texto);
    // Na primeira carreira da receita, os avisos gerais também valem.
    if (feitas === 0) for (const b of blocos) { if (b.tipo !== "nota") break; if (!l.includes(b.texto)) l.push(b.texto); }
    return l;
  }, [blocos, ativo, feitas]);
  if (fim) {
    const ult = blocos.slice(blocos.findLastIndex((b) => b.tipo === "carreira") + 1).filter((b) => b.tipo === "nota");
    return <div className="p-4 sm:p-6"><h2 className="text-2xl">Terminar a peça</h2><ul className="mt-3 list-disc space-y-1 pl-5 text-lg">{ult.map((b, i) => <li key={i}>{aviso(b.texto)}</li>)}</ul><Aula aula={aulaDe("arremate")} className="mt-6" /></div>;
  }
  if (!e) return null;
  return (
    <div className="p-4 sm:p-6">
      <p className="font-bold text-rosa-forte">{passo.parte || "Agora"}</p>
      <h2 className="text-2xl">Carreira {passo.n}</h2>
      {bloco.ate > bloco.de && <p className="text-noite-suave">Faça {bloco.ate - bloco.de + 1} carreiras seguidas deste jeito. Você está na {feitas - bloco.inicio + 1}ª.</p>}
      {notas.map((n, i) => <p key={i} className="mt-3 rounded-2xl bg-lavanda-claro p-3">{aviso(n)}</p>)}
      <ol className="mt-4 grid gap-2.5 text-lg leading-snug">
        {e.passos.map((p, i) => (
          <li key={i} className="flex gap-3 rounded-2xl bg-mostarda-claro p-3.5">
            <b className="grid size-8 flex-none place-items-center rounded-full bg-noite text-base text-white">{i + 1}</b>
            <div className="min-w-0 pt-0.5">{p.frase}{p.sub && <ol type="a" className="mt-1.5 list-[lower-alpha] space-y-1 pl-6 marker:font-bold">{p.sub.map((s, k) => <li key={k}>{s}</li>)}</ol>}</div>
          </li>
        ))}
      </ol>
      {e.conta && <p className="mt-3 text-lg font-bold text-salvia-forte">{e.conta}</p>}
      <h2 className="mt-8 border-t-2 border-dashed border-trama pt-6 text-2xl">Como fazer os pontos desta carreira</h2>
      <div className="mt-4 grid gap-9">{e.aulas.map((id) => <Aula key={id} aula={aulaDe(id)} />)}</div>
      <a href="#pontos" className="mt-8 grid min-h-11 place-items-center font-bold text-rosa-forte underline underline-offset-4">Ver a aula de todos os pontos</a>
    </div>
  );
}
