import type { ResultadoCaptura } from '@/models';
import { http, segmento } from '../client';
import { TIMEOUT_CAPTURA_MS } from '../config';

export const capturas = Object.freeze({
  /** Manda a foto para a IA. O resultado diz se entrou no álbum, se precisa confirmar ou se não reconheceu. */
  enviar(foto: Blob) {
    const form = new FormData();
    form.append('foto', foto, 'captura.jpg');
    return http.post<ResultadoCaptura>('/capturas', { form, timeoutMs: TIMEOUT_CAPTURA_MS });
  },
  /** Escolhe um dos palpites. `slug = null` significa "nenhum desses" e descarta a captura. */
  confirmar: (capturaId: string, slug: string | null) => http.post<ResultadoCaptura>(`/capturas/${segmento(capturaId)}/confirmar`, { json: { slug } }),
});
