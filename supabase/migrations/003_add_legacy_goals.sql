-- Mancha Negra — migração 003: gols de partidas não listadas (legacy_goals)
-- COMO APLICAR: no Supabase Dashboard do projeto mancha-negra
-- (https://krfcibxhwvvuktjbegoi.supabase.co), abra SQL Editor > New query,
-- cole este arquivo inteiro e clique em Run. Aplicar ANTES de importar o
-- arquivo mancha-negra-dados.json — sem esta coluna a importação falha
-- porque o site grava legacy_goals ao inserir cada jogador.
-- Não é preciso nenhuma chave além do acesso ao dashboard.
--
-- MOTIVO
-- A planilha histórica lista 54 partidas detalhadas (196 gols atribuídos
-- a jogadores), mas o ranking geral de "Dados Gerais" soma mais gols
-- (ex.: Iury Zhirkov 82 no geral, 31 nas partidas listadas). A diferença
-- são gols de partidas antigas que constam no ranking geral, mas sem a
-- partida detalhada na planilha. Esses gols ficam em players.legacy_goals
-- e o Ranking soma gols das partidas + legacy_goals, exibindo o detalhe
-- por jogador. A Início continua mostrando só os gols das partidas
-- listadas (209 pró), porque vitórias/empates/derrotas e placares só
-- existem para as partidas detalhadas.
--
-- RLS: nenhuma policy precisa mudar. As policies existentes já são por
-- tabela, não por coluna: "players_select_approved" (só aprovado lê) e
-- "players_write_admin" (só ADMIN aprovado escreve) passam a cobrir a
-- nova coluna automaticamente.

alter table public.players
  add column if not exists legacy_goals integer not null default 0
  check (legacy_goals >= 0);

-- Verificação (rode após o Run e confira o resultado):
--   select name, legacy_goals from public.players order by legacy_goals desc;
-- Antes da importação, todos os jogadores existentes mostram legacy_goals = 0.
