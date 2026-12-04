# Guia visual

## Ideias

1. **O carro é o herói.** Foto ou silhueta grande; o resto é moldura escura e vidro.
2. **A cor é a raridade.** Cada nível tem uma cor (`--r-comum` … `--r-lendario`), usada em selo, borda de carta e barra. O selo sempre traz o nome do nível: cor nunca é a única pista.
3. **Movimento conta a história.** Cartas que se distribuem, carta que gira com o scroll, visor que varre e trava. Tudo respeita "reduzir movimento".

## Tokens (`web/src/theme/tokens.ts` = `:root` de `estilo.css`)

| Token | Valor | Uso |
|---|---|---|
| `--obsidian` | `#05060b` | fundo |
| `--ink` | `#f4f6ff` | texto principal |
| `--muted` | `#9aa3ba` | texto secundário |
| `--faint` | `rgba(244,246,255,.5)` | legenda |
| `--glass`, `--glass-strong`, `--edge`, `--rule` | brancos translúcidos | cartões de vidro, bordas, divisórias |
| `--blue`, `--violet` | `#4f7bff`, `#8b5cf6` | brilho do fundo e barras de progresso |
| `--r-*` | ver tokens | raridade |

Contraste medido em teste (`theme/__tests__/tema.test.ts`): texto e cores de raridade ≥ 4,5:1 sobre o fundo. Token novo de texto só entra com teste.

## Sobreposição

Cartão de vidro (translúcido) só sobre o fundo, nunca sobre outro cartão. Onde cartões se sobrepõem (o monte de cartas do topo da landing), o fundo é opaco e os de trás escurecem (`filter: brightness`) em vez de ficar semitransparentes: dentro de cena 3D o `backdrop-filter` não desfoca os vizinhos, e um texto aparecia através do outro. Decidido em 2026-12-04.

## Tipografia

Inter Tight (títulos) e Inter (texto), do Google Fonts.

## O que não entra

Emoji, cor literal em componente (`.tsx`), sombra ou gradiente fora do `estilo.css`. O teste `web/src/__tests__/visual-slop.test.ts` falha com isso; exceção pontual leva o comentário `slop:ok <regra> <motivo>`.

## Exceções ao guia padrão (Arquitetura Padrão → Guia-Visual-e-Anti-Slop)

O visual do ShotCars veio antes do guia padrão e **diverge dele de propósito** em alguns pontos. Ficam registrados aqui até o Lucas decidir se mantém:

| Diverge em | Motivo | Desde |
|---|---|---|
| Fonte Inter / Inter Tight (o guia pede fonte do sistema) | identidade do produto | 2026-11 |
| Gradientes e brilhos no fundo, nas barras e nas silhuetas | clima "carta colecionável" | 2026-11 |
| Roxo (`--violet`, `--r-epico`) | violeta é dado (raridade épica) e brilho de fundo | 2026-11 |
| Desfoque e vidro em cartões, não só na navegação | estética de vidro em todo o app | 2026-11 |
| Animações longas (até 1,3 s), mola e escala | entrada das cartas e carta que gira | 2026-11 |

O teste `visual-slop` cobre só os `.ts/.tsx`; o `estilo.css` fica fora dele por causa destas exceções.
