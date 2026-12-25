-- Dane testowe do obejrzenia panelu: 60 dni wymyślonych graczy i 5 filmów (numery 9001–9005).
-- Można je odróżnić od prawdziwych: wersje 0.0.1–0.0.3 i identyfikator gracza zaczynający się od 7e57da7a.
-- Usuwanie: usun-dane-testowe.sql. Dopóki tu są, mieszają się z prawdziwymi graczami na wykresach.

create temp table test_sessions as
select
  ('7e57da7a-0000-4000-8000-' || lpad(player::text, 12, '0'))::uuid as player_id,
  gen_random_uuid() as session_id,
  -- Godzina bliżej wieczora, bo wtedy ludzie oglądają TikToka.
  (current_date - day_ago + make_interval(mins => (60 * (8 + 15 * sqrt(random())))::int)) at time zone 'Europe/Warsaw' as at,
  case when day_ago > 40 then '0.0.1' when day_ago > 15 then '0.0.2' else '0.0.3' end as version,
  (array['phone', 'phone', 'phone', 'phone', 'phone', 'phone', 'desktop', 'desktop', 'tablet'])[1 + floor(random() * 9)::int] as device,
  (array['tiktok', 'tiktok', 'tiktok', 'tiktok', 'tiktok', 'youtube', 'instagram', 'direct', 'direct', 'google.com'])[1 + floor(random() * 10)::int] as source,
  floor(random() * 4)::int as runs -- 0 = tylko wejście na stronę
from (
  -- Po filmie (co 12 dni) graczy jest więcej. Część graczy wraca następnego dnia.
  select day_ago, day_ago * 100 + n + case when random() < 0.2 then 100 else 0 end as player
  from generate_series(1, 60) as day_ago
  cross join lateral generate_series(1, 8 + (60 - day_ago) / 4 + 30 / (1 + (60 - day_ago) % 12)) as n
) as visits;

create temp table test_runs as
select s.*, run, at + make_interval(mins => run * 6 - 5) as run_at,
  least(300, 15 + floor(-ln(1 - random()) * 110))::int as seconds,
  random() < 0.1 as closed -- gracz zamknął stronę w trakcie
from test_sessions s cross join lateral generate_series(1, s.runs) as run;

insert into public.bugaccino_events (created_at, player_id, session_id, version, type, data)
select at, player_id, session_id, version, type, data from (
  select at, player_id, session_id, version, 'session_start' as type, jsonb_build_object(
    'device', device, 'source', source, 'language', 'pl-PL', 'tiktok_browser', source = 'tiktok',
    'width', case device when 'phone' then 390 when 'tablet' then 820 else 1920 end,
    'height', case device when 'phone' then 844 when 'tablet' then 1180 else 1080 end,
    'orientation', case device when 'desktop' then 'landscape' else 'portrait' end) as data
  from test_sessions
  union all
  select run_at, player_id, session_id, version, 'run_start', jsonb_build_object('run', run) from test_runs
  union all
  select run_at + make_interval(secs => 20 * level), player_id, session_id, version, 'upgrade_picked', jsonb_build_object(
    'run', run, 'level', level + 1, 'id', (array['espresso', 'espresso', 'espresso', 'sugar', 'sugar', 'latte'])[1 + floor(random() * 6)::int])
  from test_runs cross join lateral generate_series(1, seconds / 25) as level
  union all
  select run_at + make_interval(secs => seconds), player_id, session_id, version, 'run_end', jsonb_build_object(
    'run', run, 'time', seconds, 'kills', seconds * 2 / 3, 'level', 1 + seconds / 25,
    'result', case when seconds = 300 then 'win' else 'lose' end,
    'killer', case when seconds < 300 then 'bug-404' end, 'upgrades', '{}'::jsonb)
  from test_runs where not closed
  union all
  select run_at + make_interval(secs => seconds), player_id, session_id, version, 'page_hidden', jsonb_build_object(
    'run', run, 'time', seconds, 'kills', seconds * 2 / 3, 'level', 1 + seconds / 25)
  from test_runs where closed
  union all
  select at + interval '20 minutes', player_id, session_id, version, 'coffee_click', '{}'
  from test_sessions where random() < 0.05
) as events
order by at;

insert into public.bugaccino_videos (number, published_on, views, likes, comments, followers)
select 9000 + n, current_date - 60 + (n - 1) * 12, 1500 * n * n, 120 * n * n, 15 * n, 40 * n * n
from generate_series(1, 5) as n
on conflict (number) do nothing;

drop table test_runs, test_sessions;
