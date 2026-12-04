/** Preparação de todo teste do front (jsdom). */
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// jsdom não implementa estes.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({ matches: false, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }) as MediaQueryList;
}
// Chrome novo devolve uma Promise em scrollTo; imitar isso pega efeito que retorna o valor sem querer.
window.scrollTo = vi.fn(() => Promise.resolve()) as unknown as typeof window.scrollTo;
HTMLMediaElement.prototype.play = vi.fn(() => Promise.resolve());
HTMLMediaElement.prototype.pause = vi.fn();

beforeEach(() => {
  localStorage.clear();
  history.replaceState(null, '', '#/');
});

afterEach(() => cleanup());
