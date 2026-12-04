# AGENTS.md

Instruções para agentes de IA que mexem neste repositório.

## Stack (versões do package.json)

- Front: React 19 + TypeScript 7 (strict) + Vite 8, em `web/`. Rotas por hash (`#/albuns`), sem biblioteca de rotas.
- Back: Node 24 + Fastify 5 em JavaScript (`server/`), MongoDB, JWT. Na Vercel entra por `api/index.mjs`.
- Testes: Vitest 5 (jsdom no front, node no back) + Testing Library; E2E com Playwright 1.65 + axe-core.
- Lint: oxlint (`.oxlintrc.json`). Não usamos ESLint: o typescript-eslint depende da API em JavaScript do TypeScript, que o TypeScript 7 não tem mais.

**Não confie na memória para APIs dessas bibliotecas**: as versões são recentes. Leia o `package.json` e a doc em `node_modules/<pacote>/` antes de usar algo novo.

## Comandos

| Para quê | Comando |
|---|---|
| Instalar | `npm install` |
| Rodar com API real | `npm run dev` (precisa de `.env`) |
| Rodar só o front, sem back | `npm run dev:mock` (entrar com a conta de teste) |
| Lint | `npm run lint` |
| Tipos | `npm run typecheck` |
| Testes | `npm test` |
| E2E (build mock + Chromium) | `npm run e2e` (primeira vez: `npx playwright install chromium`) |
| Regravar prints do E2E | `npm run e2e:atualizar` (só quando a mudança visual foi de propósito) |
| Tudo antes de entregar | `npm run verificar` (lint + tipos + testes + build) e `npm run e2e` |

Antes de dizer que terminou: `npm run verificar` e `npm run e2e` passando.

## Regras

- Siga as camadas de `ARCHITECTURE.md`. O teste `web/src/__tests__/camadas.test.ts` falha se uma tela importar a infrastructure.
- Rota nova da API: implemente também no mock (`web/src/infrastructure/mock/index.ts`), com as mesmas regras de `server/dominio`.
- Cor, fonte e sombra só no `web/src/theme/`. O teste `visual-slop` falha com cor literal em `.tsx`.
- Código, nomes e textos de interface em português. Comentário explica o porquê.
- Efeito do React sempre com corpo entre chaves: `useEffect(() => chamada(), [])` devolve o retorno da chamada, e o React tenta usá-lo como limpeza (ex.: `scrollTo` devolve Promise no Chrome).
- Depois do login, quem navega é só o `GuestGuard` (usa o destino da janela de login).
- Não mexer sem perguntar: `.env`, `curadoria.json` (catálogo real), dados no Atlas.
