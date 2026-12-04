# Arquitetura

Segue a Arquitetura Padrão do Lucas (vault: `30_Recursos/Arquitetura-Padrao/`), adaptada para web + API própria.

## Pastas

```
api/index.mjs            entrada da Vercel (repassa para o Fastify)
server/                  API (JavaScript)
  app.mjs                criarApp({ db, reconhecedor, fotos, ... }) e criarAppDoAmbiente()
  server.mjs             servidor local (serve web/dist e uploads/)
  rotas/                 auth, capturas, albuns (+ autenticar.mjs)
  servicos/              consultas ao Mongo (album, catalogo em cache)
  dominio/               regras puras: album, captura, credenciais, raridades, normalizar
  infrastructure/        db, fotos (disco ou Vercel Blob), reconhecimento (Ollama ou mock)
  __tests__/
scripts/                 importar catálogo, aplicar curadoria, testar a IA
curadoria.json           espaços do álbum por marca (fonte do banco e do mock)
web/                     front (raiz do Vite)
  index.html
  src/
    main.tsx
    app/                 rotas finas: escolhem tela + guard
    screens/<tela>/      UI da tela, subcomponentes, regras.ts puras
    controllers/         useXController(), sessão, janela de login, guards, useRota
    infrastructure/      transporte, http, mock/, client, config, erros, sessao, navegacao, camera, recursos/
    models/              só tipos da API
    entities/            catálogo fixo (raridades, usuário de teste) e estados de tela
    components/ui/       design system (index.ts exporta tudo)
    theme/               estilo.css, tokens.ts, contraste.ts
    test-utils/          setup do Vitest e render com provedores
    __tests__/           visual-slop e regra de camadas
```

## Regra de dependência (front)

```
app → screens → controllers → infrastructure → models
screens → components/ui → theme
(todos podem ler entities e models)
```

- Tela nunca importa `@/infrastructure`: passa pelo controller (`caminhoDe` é reexportado por `@/controllers`).
- `components/ui` não conhece controllers nem infrastructure.
- Conferido por `web/src/__tests__/camadas.test.ts`.

No back a seta é `rotas → servicos → dominio` e `rotas → infrastructure`. `dominio/` não importa nada de fora dele.

## Contrato da API (`web/src/infrastructure`)

`VITE_API=mock` troca o HTTP pelo back-end falso; a interface é a mesma (`Transporte.enviar(req)`).

| Método | Rota | Retorno |
|---|---|---|
| `api.auth.cadastrar(email, senha)` | `POST /api/auth/cadastro` | `Token` (409 se o e-mail existe) |
| `api.auth.entrar(email, senha)` | `POST /api/auth/login` | `Token` (401 se errado) |
| `api.capturas.enviar(foto)` | `POST /api/capturas` (multipart `foto`) | `ResultadoCaptura`: `capturado`, `confirmar` (palpites) ou `desconhecido` |
| `api.capturas.confirmar(id, slug \| null)` | `POST /api/capturas/:id/confirmar` | `capturado` ou `descartado` (slug null) |
| `api.albuns.todos()` | `GET /api/albuns` | `AlbumResumo[]` |
| `api.albuns.daMarca(marca)` | `GET /api/album/:marca` | `Album` (404 se a marca não existe) |
| `api.albuns.garagem()` | `GET /api/garagem` | `GrupoGaragem[]` |

Erros chegam como `{ erro: "frase para a tela" }`. O cliente transforma em `ErroApi` (`status`, `semLogin`, `offline`); 401 com token derruba a sessão e os guards mandam para o início.

Tipos em `web/src/models/index.ts`. O mock monta as respostas com as funções de `server/dominio` (alias `@dominio`), então o formato não diverge.

## Regras do jogo (onde moram)

| Regra | Arquivo |
|---|---|
| Confiança mínima para entrar direto (0,6) | `server/dominio/captura.mjs` |
| IA só escolhe slug do catálogo; até 3 palpites | `server/infrastructure/reconhecimento/index.mjs` (`validar`) |
| Progresso, raridade, Garagem | `server/dominio/album.mjs` |
| Senha mínima (6) | `server/dominio/credenciais.mjs` e `web/src/entities/catalogo.ts` |

## Telas

| Rota | Tela | Controller | Guard |
|---|---|---|---|
| `#/` | `InicioScreen` | (só abre o login) | `GuestGuard` (logado vai para álbuns) |
| `#/camera` | `CameraScreen` | `useCameraController` | `AuthGuard` |
| `#/albuns` | `AlbunsScreen` | `useAlbunsController` | `AuthGuard` |
| `#/album/:marca` | `AlbumScreen` | `useAlbumController` | `AuthGuard` |
| `#/garagem` | `GaragemScreen` | `useGaragemController` | `AuthGuard` |
| (janela) | `JanelaLogin` | `useLoginController` | — |

## O que é obrigatório testar

- `server/dominio` e `validar` da IA: toda regra nova.
- Rotas novas da API: `server/__tests__/app.test.mjs` (banco falso, `app.inject`).
- Front: estados (`entities`), contraste e sincronia de tokens (`theme`), cliente HTTP e mock (`infrastructure`), regras puras dos controllers e das telas, um render por tela.
- E2E (`e2e/`, Playwright contra o build com `VITE_API=mock`, câmera falsa do Chromium), em celular (390) e computador (1280):
  - `fluxos.spec.ts`: criar conta, validação, senha errada, rota protegida volta para onde ia, navegação, captura (certeza alta, palpites, "nenhum desses", não reconhecido), sair.
  - `telas.spec.ts`: print de cada tela comparado com `e2e/__screenshots__/` (só tema escuro, que é o único do app).
  - `a11y.spec.ts`: axe-core (WCAG 2.2 AA) e contraste medido na página, em cada tela e na janela de login.
- Para fixar a resposta da "IA" no mock: `localStorage["shotcars-mock-sorteio"] = JSON` (`{ slug, confianca, palpites }`).
