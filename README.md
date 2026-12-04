# ShotCar's

**Acesse:** https://shotcars.vercel.app

ShotCar's é um álbum de figurinhas de carros da vida real. Você fotografa um carro na rua, a IA identifica a marca e o modelo, e ele entra no álbum da marca, com uma raridade de comum a lendário.

## Como funciona

1. **Fotografe:** abra a câmera no site e aponte para o carro.
2. **Deixe a IA reconhecer:** ela escolhe o modelo dentro de um catálogo curado. Se não tiver certeza, mostra até três palpites para você confirmar.
3. **Complete os álbuns:** cada marca tem seus espaços, e os que faltam aparecem como silhueta.

Carros reconhecidos que não têm espaço em nenhum álbum vão para a **Garagem**, então nenhuma captura se perde.

## Marcas

Volkswagen, Chevrolet, Fiat, Ford, Porsche, Toyota e Honda.

## Raridades

A raridade mede com que frequência você veria o carro na rua de uma cidade grande brasileira.

| Nível | Na rua | Exemplos |
| --- | --- | --- |
| Comum | Todo dia | Gol, Onix, Polo |
| Incomum | Toda semana | Cayenne, Macan, Fusca |
| Raro | Algumas vezes por ano | 911, Panamera, Karmann-Ghia |
| Épico | Pouquíssimas vezes na vida | SP2, Corvette, NSX |
| Lendário | Quase impossível | Carrera GT, 918 Spyder, Ford GT |

## Tecnologias

| Parte | Tecnologia |
| --- | --- |
| Front | React 19, TypeScript 7, Vite 8 |
| API | Node.js 24, Fastify 5, JWT |
| Banco | MongoDB Atlas |
| IA | Ollama Cloud (troca de provedor sem mexer no resto) |
| Fotos | Vercel Blob (disco local em desenvolvimento) |
| Testes | Vitest, Testing Library, Playwright, axe-core |
| Hospedagem | Vercel |

## Como rodar

```sh
npm install
cp .env.example .env     # preencha MONGODB_URI, JWT_SECRET e OLLAMA_API_KEY
npm run dev              # http://localhost:5173 (API em 3001)
```

Sem banco nem IA, dá para ver o app inteiro com o back-end falso:

```sh
npm run dev:mock         # entre com "Entrar com a conta de teste"
```

No celular a câmera exige HTTPS: `cloudflared tunnel --url http://localhost:5173`.

## Testes

```sh
npm test                 # unidade: front e API (Vitest)
npm run e2e              # ponta a ponta no Chromium: fluxos, prints, acessibilidade
npm run verificar        # lint + tipos + testes + build
```

## Estrutura

```
server/      API: rotas → servicos → dominio (regras puras) + infrastructure (banco, fotos, IA)
web/src/     front: app (rotas) → screens → controllers → infrastructure → models
api/         entrada da API na Vercel
scripts/     importação e curadoria do catálogo, teste da IA
```

Detalhes em [ARCHITECTURE.md](ARCHITECTURE.md), [LAYOUT.md](LAYOUT.md) e [docs/VISUAL.md](docs/VISUAL.md).
