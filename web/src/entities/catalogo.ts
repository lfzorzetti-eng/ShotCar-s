/** Dados fixos do domínio. Fonte única: telas, mock e testes leem daqui. */
import type { Raridade } from '@/models';
import { congelar } from './congelar';

export interface NivelRaridade {
  readonly id: Raridade;
  readonly rotulo: string;
  /** Com que frequência se vê na rua de uma cidade grande brasileira. */
  readonly naRua: string;
  readonly exemplos: string;
}

export const NIVEIS_RARIDADE: readonly NivelRaridade[] = congelar([
  { id: 'comum', rotulo: 'Comum', naRua: 'Todo dia', exemplos: 'Gol, Onix, Polo' },
  { id: 'incomum', rotulo: 'Incomum', naRua: 'Toda semana', exemplos: 'Cayenne, Macan, Fusca' },
  { id: 'raro', rotulo: 'Raro', naRua: 'Algumas vezes por ano', exemplos: '911, Panamera, Karmann-Ghia' },
  { id: 'epico', rotulo: 'Épico', naRua: 'Pouquíssimas vezes na vida', exemplos: 'SP2, Corvette, NSX' },
  { id: 'lendario', rotulo: 'Lendário', naRua: 'Quase impossível', exemplos: 'Carrera GT, 918 Spyder, Ford GT' },
]);

export const ROTULO_RARIDADE: Readonly<Record<Raridade, string>> = congelar(
  Object.fromEntries(NIVEIS_RARIDADE.map((n) => [n.id, n.rotulo])) as Record<Raridade, string>,
);

/** Mínimo de caracteres da senha (igual ao back: server/dominio/credenciais.mjs). */
export const SENHA_MINIMA = 6;

/** Conta do modo mock, dona dos dados de exemplo. Só existe com VITE_API=mock. */
export const USUARIO_TESTE = congelar({ email: 'teste@shotcars.app', senha: 'teste123' });

/** Silhuetas genéricas desenhadas em components/ui/Silhuetas.tsx. */
export const SILHUETAS = ['coupe', 'hatch', 'classic', 'truck'] as const;
export type Silhueta = (typeof SILHUETAS)[number];
