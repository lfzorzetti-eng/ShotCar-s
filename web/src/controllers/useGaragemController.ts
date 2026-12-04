import { api } from '@/infrastructure';
import { useCarregamento } from './useCarregamento';

export function useGaragemController() {
  const { estado } = useCarregamento(api.albuns.garagem, 'garagem');
  return { estado };
}
