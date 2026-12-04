/** Câmera do navegador: abrir, parar e tirar um quadro como JPEG. */

/** Lado maior da foto enviada à IA. */
export const LADO_MAXIMO_FOTO = 1280;
export const QUALIDADE_JPEG = 0.85;

export const cameraDisponivel = () => Boolean(navigator.mediaDevices?.getUserMedia);

export function abrirCamera(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
    audio: false,
  });
}

export const pararCamera = (stream: MediaStream | null) => stream?.getTracks().forEach((t) => t.stop());

/** Tamanho final do quadro, reduzido para caber em `ladoMaximo` sem aumentar foto pequena. */
export function tamanhoDoQuadro(largura: number, altura: number, ladoMaximo = LADO_MAXIMO_FOTO) {
  const escala = Math.min(1, ladoMaximo / Math.max(largura, altura));
  return { largura: Math.round(largura * escala), altura: Math.round(altura * escala) };
}

/** O quadro atual do vídeo vira JPEG via <canvas>. */
export function capturarQuadro(video: HTMLVideoElement): Promise<Blob> {
  if (!video.videoWidth || !video.videoHeight) return Promise.reject(new Error('Vídeo ainda sem imagem'));
  const { largura, altura } = tamanhoDoQuadro(video.videoWidth, video.videoHeight);
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  canvas.getContext('2d')?.drawImage(video, 0, 0, largura, altura);
  return new Promise((ok, falha) => canvas.toBlob((b) => (b ? ok(b) : falha(new Error('Não consegui gerar a foto'))), 'image/jpeg', QUALIDADE_JPEG));
}
