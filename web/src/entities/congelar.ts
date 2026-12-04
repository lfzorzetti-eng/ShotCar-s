/** Congela o objeto e tudo dentro dele. */
export function congelar<T>(obj: T): Readonly<T> {
  if (obj && typeof obj === 'object') {
    for (const valor of Object.values(obj)) congelar(valor);
    Object.freeze(obj);
  }
  return obj;
}
