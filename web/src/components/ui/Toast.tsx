/** Recado curto no rodapé. `useToast()` devolve a função que mostra. */
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

export const DURACAO_TOAST_MS = 2600;

const Contexto = createContext<((mensagem: string) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [mensagem, setMensagem] = useState('');
  const [visivel, setVisivel] = useState(false);
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined);

  const mostrar = useCallback((texto: string) => {
    setMensagem(texto);
    setVisivel(true);
    clearTimeout(relogio.current);
    relogio.current = setTimeout(() => setVisivel(false), DURACAO_TOAST_MS);
  }, []);

  return (
    <Contexto.Provider value={mostrar}>
      {children}
      <div className={`toast glass ${visivel ? 'is-shown' : ''}`} role="status">
        {mensagem}
      </div>
    </Contexto.Provider>
  );
}

export function useToast() {
  const t = useContext(Contexto);
  if (!t) throw new Error('useToast fora do ToastProvider');
  return t;
}
