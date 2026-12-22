import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

const PREFIXO = "fiozary.";
export const CHAVES = ["receitas", "progresso", "fios", "rascunho", "preco", "salvas"];

function ler(chave, inicial) {
  try {
    const v = JSON.parse(localStorage.getItem(PREFIXO + chave));
    return v ?? inicial;
  } catch { return inicial; }
}

/** Estado do React que também fica guardado no localStorage. */
export function usePersistido(chave, inicial) {
  const [valor, definir] = useState(() => ler(chave, inicial));
  useEffect(() => {
    try { localStorage.setItem(PREFIXO + chave, JSON.stringify(valor)); }
    catch { window.dispatchEvent(new CustomEvent("fiozary:sem-espaco")); }
  }, [chave, valor]);
  return [valor, definir];
}

export const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const PROGRESSO_VAZIO = { feitas: 0, motivo: 0, segundos: 0, em: 0 };

/**
 * Um cronômetro só para o app inteiro: continua contando ao trocar de tela.
 * O tempo é salvo a cada 10 s; ao reabrir a página ele volta pausado.
 */
export function useCronometro(progresso, setProgresso) {
  const [ativo, setAtivo] = useState(null); // { id, desde }
  const ref = useRef(null);
  ref.current = ativo;

  const guardar = useCallback((continuar) => {
    const a = ref.current;
    if (!a) return;
    const agora = Date.now();
    setProgresso((p) => {
      const atual = p[a.id] || PROGRESSO_VAZIO;
      return { ...p, [a.id]: { ...atual, segundos: atual.segundos + (agora - a.desde) / 1000, em: agora } };
    });
    ref.current = continuar ? { id: a.id, desde: agora } : null;
    setAtivo(ref.current);
  }, [setProgresso]);

  useEffect(() => {
    if (!ativo) return;
    const t = setInterval(() => guardar(true), 10000);
    return () => clearInterval(t);
  }, [ativo?.id, guardar]);
  useEffect(() => {
    const sair = () => flushSync(() => guardar(true));
    addEventListener("pagehide", sair);
    return () => removeEventListener("pagehide", sair);
  }, [guardar]);

  return {
    ativo,
    alternar(id) {
      const mesmo = ref.current?.id === id;
      guardar(false);
      if (!mesmo) { ref.current = { id, desde: Date.now() }; setAtivo(ref.current); }
    },
    parar(id) { if (ref.current?.id === id) guardar(false); },
    /** Joga fora o que está correndo sem salvar (usado ao zerar ou apagar). */
    descartar(id) { if (ref.current?.id === id) { ref.current = null; setAtivo(null); } },
    segundos(id) {
      return (progresso[id]?.segundos || 0) + (ativo?.id === id ? (Date.now() - ativo.desde) / 1000 : 0);
    },
  };
}

/** Redesenha o componente a cada segundo enquanto o cronômetro corre. */
export function useSegundo(ligado) {
  const [, bater] = useState(0);
  useEffect(() => {
    if (!ligado) return;
    const t = setInterval(() => bater((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [ligado]);
}

/** Mantém a tela acesa de verdade (Wake Lock), quando o navegador deixa. */
export function useTelaAcesa(avisar) {
  const [ligada, setLigada] = useState(false);
  const trava = useRef(null);
  const pedir = useCallback(async () => {
    try { trava.current = await navigator.wakeLock.request("screen"); return true; }
    catch { return false; }
  }, []);
  useEffect(() => {
    if (!ligada) return;
    const voltar = () => { if (document.visibilityState === "visible") pedir(); };
    document.addEventListener("visibilitychange", voltar);
    return () => { document.removeEventListener("visibilitychange", voltar); trava.current?.release().catch(() => {}); trava.current = null; };
  }, [ligada, pedir]);
  return [ligada, async () => {
    if (ligada) { setLigada(false); return; }
    if (await pedir()) { setLigada(true); avisar("A tela vai ficar acesa enquanto você crocheta."); }
    else avisar("Este navegador não deixou travar a tela. Aumente o tempo de tela nos ajustes do celular.");
  }];
}

/* ---------- números e formatos ---------- */

export { num } from "./preco.js";
export const dinheiro = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export function relogio(seg) {
  const s = Math.floor(seg), d = (n) => String(n).padStart(2, "0");
  return `${d(Math.floor(s / 3600))}:${d(Math.floor(s / 60) % 60)}:${d(s % 60)}`;
}
export function duracao(seg) {
  const m = Math.round(seg / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;
}

/* ---------- copiar, baixar e fotos ---------- */

export async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch { /* tenta o jeito antigo */ }
  const t = document.createElement("textarea");
  t.value = texto; t.style.cssText = "position:fixed;opacity:0";
  document.body.append(t); t.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { /* sem permissão */ }
  t.remove();
  return ok;
}

/** Baixa um arquivo pelo navegador. */
export async function baixar(nome, conteudo) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([conteudo], { type: "text/plain;charset=utf-8" }));
  a.download = nome; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return true;
}

export const nomeArquivo = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "receita";

/** Reduz a foto para caber no armazenamento do navegador. */
export async function reduzirFoto(arquivo) {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const f = Math.min(1, 800 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * f); c.height = Math.round(img.naturalHeight * f);
    const x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.78);
  } finally { URL.revokeObjectURL(url); }
}
