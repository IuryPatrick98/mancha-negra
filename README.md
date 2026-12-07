# Mancha Negra — Histórico do Time

Site estático em preto e branco para registrar o histórico do time **Mancha Negra**:
amistosos, torneios, artilharia, assistências e partidas passadas.
Visual esportivo e ousado, em tema escuro.

## O que tem

- **Início** — campanha geral (partidas, vitórias, empates, derrotas, gols pró/contra
  e saldo) e destaques de artilharia, assistências e G+A.
- **Partidas** — cadastrar amistoso ou torneio com data, adversário, nome do
  torneio, placar, gols e assistências por jogador, observações, editar e
  excluir, com filtro por tipo.
- **Ranking** — gols, assistências e G+A calculados automaticamente a partir
  das partidas registradas.
- **Elenco** — cadastrar jogador com nome, posição, número da camisa e foto
  (opcional), editar e excluir. A foto é redimensionada no navegador para no
  máximo 256px antes de salvar; jogadores sem foto aparecem com uma silhueta.
  A foto aparece no Elenco, no Ranking e nos destaques da página inicial.

## Como usar

Abra o site, cadastre os jogadores em **Elenco** e depois registre as partidas
em **Partidas**. O ranking é recalculado sozinho.

## Onde os dados ficam

Os dados ficam salvos apenas no navegador de quem cadastra, em
`localStorage` (chave `mancha-negra-v1`). Eles **não sincronizam** entre
pessoas ou aparelhos. Use o botão **Exportar dados** na página inicial para
fazer backup em JSON (as fotos, já comprimidas, vão junto no arquivo), e
**Importar dados** para restaurar.

## Rodar localmente

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Publicar na Vercel

O projeto é estático, sem build step: `index.html` + `logo.png` na raiz.
Basta importar o repositório no Vercel (ou fazer deploy a partir do GitHub)
que o site fica no ar.

## Arquivos

- `index.html` — site completo (HTML + CSS + JS, sem dependências externas)
- `logo.png` — escudo do Mancha Negra
- `vercel.json` — configuração mínima de site estático
