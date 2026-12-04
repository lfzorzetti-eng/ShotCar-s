/**
 * De onde vêm os dados. VITE_API=mock liga o back-end falso (npm run dev:mock);
 * sem a variável, o app fala com a API real em /api (proxy do Vite em dev, mesma origem na Vercel).
 */
export type ModoApi = 'mock' | 'http';

export const MODO_API: ModoApi = import.meta.env.VITE_API === 'mock' ? 'mock' : 'http';
export const BASE_URL = '/api';

/** Pedidos comuns. */
export const TIMEOUT_MS = 30_000;
/** A IA pode levar até 2 min (timeout do Ollama no back). */
export const TIMEOUT_CAPTURA_MS = 180_000;
