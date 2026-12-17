# Leitor de patrimônio (TI Slaviero)

App para registrar códigos de etiquetas de patrimônio pela câmera (Android e iPhone) ou por digitação.
As leituras ficam num servidor, então todos os aparelhos veem a mesma lista.

## Estrutura

- `index.html`: o app (PWA instalável no Android e no iPhone)
- `manifest.json` e `icon-*.png`: instalação na tela inicial
- `server/server.js`: API de sincronização e entrega do app (sem dependências externas)

## 1. Subir o servidor

Requer **Node.js 22.13 ou mais novo**.

Variáveis de ambiente:

| Variável | Obrigatória | Para que serve |
|---|---|---|
| `TOKEN` | sim | senha de acesso, com pelo menos 8 caracteres |
| `PORT` | não | porta HTTP (padrão 3000) |
| `DB_FILE` | não | arquivo do banco SQLite (padrão `server/data/leitor.db`) |
| `CORS_ORIGIN` | não | site liberado para o app, ex.: `https://informatica5slavierohoteis-collab.github.io` |

Teste local:

```bash
cd server
TOKEN=uma-senha-longa npm start
```

Abra `http://localhost:3000`.

### Hospedagem

O banco é um arquivo SQLite, então o servidor precisa de **disco persistente**. Em hospedagens gratuitas, os dados somem quando o servidor reinicia. Opções:

- **Render** (plano pago com disco persistente): Build Command vazio, Start Command `node server/server.js`, variável `TOKEN`, e um disco montado em `/opt/render/project/src/server/data` (ou defina `DB_FILE` para o caminho do disco).
- **Railway** ou **Fly.io**: mesmo modelo, com volume persistente.

Depois de publicado, anote o endereço (ex.: `https://leitor-patrimonio.onrender.com`).

## 2. Ligar o app ao servidor

No `index.html`, troque a linha:

```js
const API_BASE = 'https://SEU-SERVIDOR.onrender.com';
```

pelo endereço real do servidor. Se o app for servido pelo próprio servidor, use `''`.

Se o app ficar no GitHub Pages, configure `CORS_ORIGIN` com a origem do GitHub Pages, por exemplo `https://informatica5slavierohoteis-collab.github.io`.

## 3. Instalar nos celulares

A senha é pedida uma vez: toque em **Configurar acesso** e digite o `TOKEN`.

- **Android (Chrome):** abra o endereço, menu ⋮ › **Instalar app** (ou "Adicionar à tela inicial").
- **iPhone (Safari):** abra o endereço, Compartilhar › **Adicionar à Tela de Início**. O Safari precisa ser usado para instalar.

A câmera exige HTTPS, que o Render e o GitHub Pages já fornecem.

## Como funciona a sincronização

- Cada leitura recebe um id único, então reenvios não duplicam registros.
- Sem internet, a leitura fica salva no aparelho e é enviada quando a conexão voltar.
- A lista é atualizada a cada 15 segundos com o app aberto, e ao voltar para ele.
- **Limpar tudo** apaga a lista de todos os aparelhos, por isso pede confirmação.

## Limitações conhecidas

- No iPhone, o Safari pode apagar dados locais de um app instalado que fique muito tempo sem ser aberto. Como os dados ficam no servidor, isso não causa perda: basta abrir o app para sincronizar.
- A senha é única para todos. Para controle por pessoa, seria preciso um login por usuário.
