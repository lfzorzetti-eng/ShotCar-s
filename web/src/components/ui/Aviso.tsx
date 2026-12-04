/** Mensagem de carregando, vazio ou erro no lugar do conteúdo. */
import { useEffect, useState } from 'react';

/** "Carregando…" só aparece se demorar: evita piscar em resposta rápida. */
export const ATRASO_CARREGANDO_MS = 200;

export function Aviso({ texto, erro = false }: { readonly texto: string; readonly erro?: boolean }) {
  return (
    <div className={`wrap aviso ${erro ? 'is-erro' : ''}`} role={erro ? 'alert' : 'status'}>
      <div className="empty glass">{texto}</div>
    </div>
  );
}

export function Carregando() {
  const [mostrar, setMostrar] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMostrar(true), ATRASO_CARREGANDO_MS);
    return () => clearTimeout(t);
  }, []);
  return mostrar ? <Aviso texto="Carregando…" /> : null;
}
