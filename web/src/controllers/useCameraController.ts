/** Câmera: abre o vídeo, manda o quadro para a IA e conduz a confirmação entre palpites. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { EstadoCamera } from '@/entities';
import { abrirCamera, api, cameraDisponivel, capturarQuadro, mensagemErro, pararCamera } from '@/infrastructure';
import type { ResultadoCaptura } from '@/models';

/** Resultado da API → estado da tela. */
export function estadoDoResultado(r: ResultadoCaptura): EstadoCamera {
  switch (r.resultado) {
    case 'capturado':
      return { fase: 'capturado', modelo: r.modelo, novo: r.novo, confianca: r.confianca ?? null };
    case 'confirmar':
      return { fase: 'confirmar', capturaId: r.capturaId, palpites: r.palpites, enviando: false };
    case 'descartado':
      return EstadoCamera.pronta(true);
    default:
      return { fase: 'desconhecido' };
  }
}

export function useCameraController() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [estado, setEstado] = useState<EstadoCamera>(() => (cameraDisponivel() ? { fase: 'abrindo' } : { fase: 'indisponivel' }));
  const [stream, setStream] = useState<MediaStream | null>(null);
  /** Sobe a cada "Permitir câmera": o efeito abaixo pede a câmera de novo. */
  const [tentativa, setTentativa] = useState(0);

  // Pede a câmera. Se a tela fechar antes da resposta, a câmera recebida é desligada na hora.
  useEffect(() => {
    if (!cameraDisponivel()) return;
    let valido = true;
    abrirCamera().then(
      (aberto) => {
        if (!valido) return pararCamera(aberto);
        setStream(aberto); // fica "abrindo" até o vídeo ter imagem (efeito abaixo)
      },
      (e) => valido && setEstado({ fase: 'bloqueada', mensagem: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      valido = false;
    };
  }, [tentativa]);

  // Stream antigo (ou ao sair da tela) é desligado: a luz da câmera apaga.
  useEffect(() => () => pararCamera(stream), [stream]);

  // O vídeo recebe o stream; só libera o botão quando ele tem imagem (antes disso a foto sairia vazia).
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = stream;
    if (!stream) return;
    const pronto = () => setEstado(EstadoCamera.pronta());
    video.addEventListener('loadeddata', pronto, { once: true });
    return () => video.removeEventListener('loadeddata', pronto);
  }, [stream]);
  useEffect(() => {
    if (estado.fase === 'pronta') videoRef.current?.play().catch(() => {});
  }, [estado.fase]);

  /** Botão "Permitir câmera" depois de um bloqueio. */
  const abrir = useCallback(() => {
    setEstado({ fase: 'abrindo' });
    setTentativa((n) => n + 1);
  }, []);

  const capturar = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !EstadoCamera.podeCapturar(estado)) return;
    setEstado({ fase: 'reconhecendo' });
    try {
      const foto = await capturarQuadro(video);
      video.pause();
      setEstado(estadoDoResultado(await api.capturas.enviar(foto)));
    } catch (e) {
      setEstado({ fase: 'falha', mensagem: mensagemErro(e, 'Não consegui tirar a foto. Tente de novo.') });
    }
  }, [estado]);

  const escolher = useCallback(
    async (slug: string | null) => {
      if (estado.fase !== 'confirmar' || estado.enviando) return;
      setEstado({ ...estado, enviando: true });
      try {
        setEstado(estadoDoResultado(await api.capturas.confirmar(estado.capturaId, slug)));
      } catch (e) {
        setEstado({ fase: 'falha', mensagem: mensagemErro(e) });
      }
    },
    [estado],
  );

  const deNovo = useCallback(() => setEstado(EstadoCamera.pronta()), []);

  return { videoRef, estado, temImagem: Boolean(stream), abrir, capturar, escolher, deNovo };
}
