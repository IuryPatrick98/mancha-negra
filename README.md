# Mancha Negra — Histórico do Time

Site em preto e branco para registrar o histórico do time **Mancha Negra**:
amistosos, torneios, artilharia, assistências e partidas passadas.
Visual esportivo e ousado, em tema escuro.

## Acesso — login com Google

O acesso é com a conta Google, verificado pelo Supabase Auth:

- Quem entra com Google pela primeira vez fica **PENDENTE** e não vê nada
  até o ADMIN aprovar.
- **ADMIN** (Iury e Nicolas, os ADMINs raiz) cria, edita e exclui jogadores,
  partidas, gols/assistências e fotos, e gerencia os usuários na aba
  **Acesso**: aprovar/recusar pendentes, bloquear/desbloquear, trocar o
  papel entre ADMIN e USER e remover usuários.
- **USER** aprovado só visualiza — sem criar, editar ou excluir.
- Os ADMINs raiz são protegidos contra bloqueio, remoção e rebaixamento.

> Atenção: o app Google está em modo de teste no Google Cloud — só o
> e-mail de teste cadastrado consegue logar até o app ser publicado.
> Para liberar outros usuários, publique o app OAuth no Google Cloud.

## O que tem

- **Início** — campanha geral (partidas, vitórias, empates, derrotas, gols pró/contra
  e saldo) e destaques de artilharia, assistências e G+A.
- **Partidas** — cadastrar amistoso ou torneio com data, adversário, nome do
  torneio, placar, gols e assistências por jogador, observações, editar e
  excluir, com filtro por tipo. (Só ADMIN.)
- **Ranking** — gols, assistências e G+A calculados automaticamente a partir
  das partidas registradas.
- **Elenco** — cadastrar jogador com nome, posição, número da camisa e foto
  (opcional), editar e excluir. A foto é redimensionada no navegador para no
  máximo 256px antes de salvar; jogadores sem foto aparecem com uma silhueta.
  A foto aparece no Elenco, no Ranking e nos destaques da página inicial.
  (Só ADMIN.)
- **Acesso** — painel do ADMIN para gerenciar usuários (só ADMIN).

## Onde os dados ficam

Os dados ficam no banco compartilhado do **Supabase**
(projeto `mancha-negra`, região São Paulo — `sa-east-1`) e **sincronizam**
entre pessoas e aparelhos. As regras de quem pode ler e escrever são
impostas no banco (Row Level Security), não só na tela.

Use o botão **Exportar dados** na página inicial para fazer backup em JSON
(as fotos, já comprimidas, vão junto no arquivo), e **Importar dados**
(só ADMIN) para restaurar.

## Banco de dados — aplicar o SQL (passo obrigatório)

O site só funciona depois que o esquema for aplicado no Supabase.
No dashboard do projeto `mancha-negra`, abra **SQL Editor > New query**,
cole o arquivo `supabase/migrations/001_init.sql` inteiro e clique em
**Run**. Ele cria as tabelas `profiles`, `players`, `matches` e
`match_stats`, as funções e triggers de perfil/aprovação e as políticas
RLS. A base começa vazia — nenhum jogador ou partida é criado pelo SQL.

Também é preciso, no Supabase, em **Authentication > URL Configuration**:
- **Site URL:** `https://mancha-negra.vercel.app`
- **Redirect URLs:** incluir `https://mancha-negra.vercel.app/**`

Sem isso, depois do login com Google o usuário pode não voltar para o site.

## Rodar localmente

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Publicar na Vercel

O projeto é estático, sem build step: `index.html` + `logo.png` na raiz.
Basta importar o repositório no Vercel (ou fazer deploy a partir do GitHub)
que o site fica no ar. O deploy atual é manual (o projeto Vercel não está
vinculado ao Git); para deploy automático a cada push, instale a integração
do GitHub no painel da Vercel e vincule o repositório `IuryPatrick98/mancha-negra`
ao projeto `mancha-negra`.

## Arquivos

- `index.html` — site completo (HTML + CSS + JS, com Supabase via CDN)
- `logo.png` — escudo do Mancha Negra (o site também tem a logo embutida
  como fallback; o arquivo separado não está no GitHub por limite do
  conector para binários)
- `vercel.json` — configuração mínima de site estático
- `supabase/migrations/001_init.sql` — esquema do banco + RLS (aplicar no SQL Editor)
