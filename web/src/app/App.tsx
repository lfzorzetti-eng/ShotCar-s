import { useEffect } from 'react';
import { ToastProvider } from '@/components/ui';
import { JanelaLoginProvider, SessaoProvider, caminhoDe, useRota } from '@/controllers';
import { Moldura } from '@/screens/moldura/Moldura';
import { TelaDaRota } from './rotas';

export function App() {
  return (
    <SessaoProvider>
      <JanelaLoginProvider>
        <ToastProvider>
          <Moldura>
            <Vista />
          </Moldura>
        </ToastProvider>
      </JanelaLoginProvider>
    </SessaoProvider>
  );
}

/** Cada tela nova começa do topo. */
function TopoAoEntrar() {
  // Chaves: no Chrome novo scrollTo devolve uma Promise, e o React a chamaria como limpeza do efeito.
  useEffect(() => {
    scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  return null;
}

/** key por rota: cada visita remonta a tela e repete a animação de entrada. */
function Vista() {
  const rota = useRota();
  return (
    <div key={caminhoDe(rota)} className="view is-active" data-view={rota.tela}>
      <TopoAoEntrar />
      <TelaDaRota rota={rota} />
    </div>
  );
}
