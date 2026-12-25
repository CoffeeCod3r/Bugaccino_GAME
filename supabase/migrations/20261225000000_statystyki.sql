-- Bugaccino: anonimowe statystyki gry (etap 1: zbieranie danych i podsumowania).
-- Działa też w projekcie Supabase dzielonym z inną aplikacją: wszystko jest w schemacie bugaccino
-- albo ma przedrostek bugaccino_. Usuwanie: supabase/usun-bugaccino.sql.
-- Zasada: gra (rola anon) może tylko dodawać zdarzenia. Czytać może tylko admin z tabeli bugaccino.admins.

create schema bugaccino; -- niewidoczny przez API
revoke all on schema bugaccino from public;
grant usage on schema bugaccino to anon, authenticated;

-- ---------------------------------------------------------------- sprawdzanie danych zdarzeń

-- Liczba całkowita w zakresie.
create function bugaccino.is_int(data jsonb, key text, low numeric, high numeric) returns boolean
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(data -> key) = 'number'
    then (data ->> key)::numeric between low and high and (data ->> key)::numeric = trunc((data ->> key)::numeric)
    else false end
$$;

create function bugaccino.is_text(data jsonb, key text, pattern text) returns boolean
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(data -> key) = 'string' then (data ->> key) ~ pattern else false end
$$;

-- { "espresso": 2, ... }
create function bugaccino.is_counts(data jsonb, key text) returns boolean
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(data -> key) = 'object'
    then not exists (
      select 1 from jsonb_object_keys(data -> key) as name
      where name !~ '^[a-z0-9-]{1,40}$' or not bugaccino.is_int(data -> key, name, 0, 1000))
    else false end
$$;

-- Każdy typ zdarzenia ma stałą listę pól. Nadmiarowe pole odrzuca zdarzenie.
create function bugaccino.is_valid_event(type text, data jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(case when jsonb_typeof(data) <> 'object' then false else case type
    when 'session_start' then
      data - array['device', 'width', 'height', 'orientation', 'language', 'source', 'tiktok_browser'] = '{}'
      and bugaccino.is_text(data, 'device', '^(phone|tablet|desktop)$')
      and bugaccino.is_int(data, 'width', 1, 20000)
      and bugaccino.is_int(data, 'height', 1, 20000)
      and bugaccino.is_text(data, 'orientation', '^(portrait|landscape)$')
      and bugaccino.is_text(data, 'language', '^[A-Za-z0-9-]{1,20}$')
      and bugaccino.is_text(data, 'source', '^[a-z0-9.-]{1,100}$')
      and jsonb_typeof(data -> 'tiktok_browser') = 'boolean'
    when 'run_start' then
      data - array['run'] = '{}' and bugaccino.is_int(data, 'run', 1, 10000)
    when 'run_end' then
      data - array['run', 'time', 'kills', 'level', 'result', 'killer', 'upgrades'] = '{}'
      and bugaccino.is_int(data, 'run', 1, 10000)
      and bugaccino.is_int(data, 'time', 0, 3600)
      and bugaccino.is_int(data, 'kills', 0, 100000)
      and bugaccino.is_int(data, 'level', 1, 1000)
      and bugaccino.is_text(data, 'result', '^(win|lose)$')
      and (data -> 'killer' = 'null' or bugaccino.is_text(data, 'killer', '^[a-z0-9-]{1,40}$'))
      and bugaccino.is_counts(data, 'upgrades')
    when 'page_hidden' then
      data - array['run', 'time', 'kills', 'level'] = '{}'
      and bugaccino.is_int(data, 'run', 1, 10000)
      and bugaccino.is_int(data, 'time', 0, 3600)
      and bugaccino.is_int(data, 'kills', 0, 100000)
      and bugaccino.is_int(data, 'level', 1, 1000)
    when 'upgrade_picked' then
      data - array['run', 'id', 'level'] = '{}'
      and bugaccino.is_int(data, 'run', 1, 10000)
      and bugaccino.is_text(data, 'id', '^[a-z0-9-]{1,40}$')
      and bugaccino.is_int(data, 'level', 1, 1000)
    when 'boss_reached' then
      data - array['run', 'id', 'time'] = '{}'
      and bugaccino.is_int(data, 'run', 1, 10000)
      and bugaccino.is_text(data, 'id', '^[a-z0-9-]{1,40}$')
      and bugaccino.is_int(data, 'time', 0, 3600)
    when 'boss_defeated' then
      data - array['run', 'id', 'time'] = '{}'
      and bugaccino.is_int(data, 'run', 1, 10000)
      and bugaccino.is_text(data, 'id', '^[a-z0-9-]{1,40}$')
      and bugaccino.is_int(data, 'time', 0, 3600)
    when 'coffee_click' then data = '{}'
    else false
  end end, false)
$$;

-- ---------------------------------------------------------------- tabela i dostęp

create table public.bugaccino_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  player_id uuid not null,
  session_id uuid not null,
  version text not null check (version ~ '^\d{1,3}\.\d{1,3}\.\d{1,3}$'),
  type text not null,
  data jsonb not null default '{}',
  constraint bugaccino_events_data_size check (octet_length(data::text) <= 2048),
  constraint bugaccino_events_valid check (bugaccino.is_valid_event(type, data))
);
create index bugaccino_events_created_at on public.bugaccino_events (created_at);
create index bugaccino_events_player on public.bugaccino_events (player_id, created_at);
create index bugaccino_events_session on public.bugaccino_events (session_id);

-- Konta adminów. Wpis dodajesz ręcznie w SQL Editor (supabase/README.md).
create table bugaccino.admins (user_id uuid primary key references auth.users (id) on delete cascade);
revoke all on bugaccino.admins from public, anon, authenticated;

create function bugaccino.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from bugaccino.admins where user_id = (select auth.uid()))
$$;
revoke execute on function bugaccino.is_admin() from public, anon;
grant execute on function bugaccino.is_admin() to authenticated;

alter table public.bugaccino_events enable row level security;
revoke all on public.bugaccino_events from public, anon, authenticated;

-- Gra nie może ustawić id ani created_at, bo nie ma uprawnień do tych kolumn.
grant insert (player_id, session_id, version, type, data) on public.bugaccino_events to anon;
create policy "gra dodaje zdarzenia" on public.bugaccino_events for insert to anon with check (true);

grant select on public.bugaccino_events to authenticated;
create policy "admin czyta zdarzenia" on public.bugaccino_events for select to authenticated
  using ((select bugaccino.is_admin()));

-- ---------------------------------------------------------------- limity miejsca

-- Klucz gry jest publiczny, a baza wspólna, więc zdarzeń nie może przybywać bez końca:
-- najwyżej 50 tys. dziennie i 250 tys. łącznie, potem znikają najstarsze.
create table bugaccino.usage (
  only_row boolean primary key default true check (only_row),
  day date not null default current_date,
  today int not null default 0,
  total int not null default 0
);
insert into bugaccino.usage default values;
revoke all on bugaccino.usage from public, anon, authenticated;

create function bugaccino.count_added() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  added int := (select count(*) from added_rows);
  used bugaccino.usage;
begin
  update bugaccino.usage set
    today = case when day = current_date then today + added else added end,
    day = current_date,
    total = total + added
  returning * into used;

  if used.today > 50000 then
    raise exception 'Dzienny limit zdarzeń' using errcode = '23514';
  end if;
  if used.total > 250000 then
    delete from public.bugaccino_events where id in (
      select id from public.bugaccino_events order by id limit least(used.total - 250000, 500));
  end if;
  return null;
end
$$;

create function bugaccino.count_deleted() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update bugaccino.usage set total = total - (select count(*) from deleted_rows);
  return null;
end
$$;

create trigger bugaccino_count_added after insert on public.bugaccino_events
  referencing new table as added_rows for each statement execute function bugaccino.count_added();
create trigger bugaccino_count_deleted after delete on public.bugaccino_events
  referencing old table as deleted_rows for each statement execute function bugaccino.count_deleted();
revoke execute on function bugaccino.count_added(), bugaccino.count_deleted() from public, anon, authenticated;

-- ---------------------------------------------------------------- podsumowania dla panelu

-- Rundy rozpoczęte w zakresie dat. Runda bez run_end (zamknięta strona) ma result = null,
-- a jej czas pochodzi z ostatniego page_hidden.
create function bugaccino.runs_between(p_from timestamptz, p_to timestamptz, p_version text)
returns table (
  session_id uuid, run int, player_id uuid, version text, started_at timestamptz,
  seconds int, kills int, level int, result text, killer text
)
language sql stable set search_path = '' as $$
  select s.session_id, (s.data ->> 'run')::int, s.player_id, s.version, s.created_at,
    coalesce(e.seconds, 0), coalesce(e.kills, 0), coalesce(e.level, 1), e.result, e.killer
  from public.bugaccino_events s
  left join lateral (
    select max((e.data ->> 'time')::int) as seconds, max((e.data ->> 'kills')::int) as kills,
      max((e.data ->> 'level')::int) as level, max(e.data ->> 'result') as result, max(e.data ->> 'killer') as killer
    from public.bugaccino_events e
    where e.session_id = s.session_id and e.type in ('run_end', 'page_hidden') and e.data -> 'run' = s.data -> 'run'
  ) e on true
  where s.type = 'run_start' and s.created_at >= p_from and s.created_at < p_to
    and (p_version is null or s.version = p_version)
$$;

create function bugaccino.kpi(p_from timestamptz, p_to timestamptz, p_version text) returns jsonb
language sql stable set search_path = '' as $$
  with ev as (
    select player_id, session_id, type from public.bugaccino_events
    where created_at >= p_from and created_at < p_to and (p_version is null or version = p_version)
  ), runs as (
    select * from bugaccino.runs_between(p_from, p_to, p_version)
  ), firsts as (
    select player_id, min(created_at) as first_at, (array_agg(version order by created_at))[1] as version
    from public.bugaccino_events group by player_id
  ), cohort as (
    -- Nowi gracze z zakresu, dla których następny dzień już się skończył.
    select player_id, (first_at at time zone 'Europe/Warsaw')::date as day from firsts
    where first_at >= p_from and first_at < p_to and (p_version is null or version = p_version)
      and (first_at at time zone 'Europe/Warsaw')::date + 1 < (now() at time zone 'Europe/Warsaw')::date
  )
  select jsonb_build_object(
    'players', (select count(distinct player_id) from ev),
    'sessions', (select count(distinct session_id) from ev),
    'runs', (select count(*) from runs),
    'play_seconds', (select coalesce(sum(seconds), 0) from runs),
    'avg_run_seconds', (select round(avg(seconds)) from runs where result is not null),
    'returned_pct', (
      select round(100.0 * count(*) filter (where exists (
        select 1 from public.bugaccino_events e where e.player_id = c.player_id
          and e.created_at >= (c.day + 1)::timestamp at time zone 'Europe/Warsaw'
          and e.created_at < (c.day + 2)::timestamp at time zone 'Europe/Warsaw'
      )) / nullif(count(*), 0), 1) from cohort c),
    'coffee_clicks', (select count(*) from ev where type = 'coffee_click')
  )
$$;

-- Wszystkie dane panelu w jednym zapytaniu. p_version = null oznacza wszystkie wersje.
create function public.bugaccino_admin_stats(p_from timestamptz, p_to timestamptz, p_version text default null) returns jsonb
language plpgsql stable set search_path = '' as $$
begin
  if not bugaccino.is_admin() then
    raise exception 'Brak dostępu' using errcode = '42501';
  end if;
  if p_from >= p_to or p_to - p_from > interval '400 days' then
    raise exception 'Nieprawidłowy zakres dat' using errcode = '22023';
  end if;

  return (
    with ev as materialized (
      select player_id, session_id, type, data, (created_at at time zone 'Europe/Warsaw') as at
      from public.bugaccino_events
      where created_at >= p_from and created_at < p_to and (p_version is null or version = p_version)
    ), runs as materialized (
      select *, (started_at at time zone 'Europe/Warsaw') as at from bugaccino.runs_between(p_from, p_to, p_version)
    ), sessions as (
      select * from ev where type = 'session_start'
    ), days as (
      select day::date from generate_series(
        (p_from at time zone 'Europe/Warsaw')::date::timestamp,
        ((p_to - interval '1 microsecond') at time zone 'Europe/Warsaw')::date::timestamp, interval '1 day') as day
    ), recent as (
      select * from runs order by started_at desc limit 50
    )
    select jsonb_build_object(
      'kpi', bugaccino.kpi(p_from, p_to, p_version),
      'kpi_previous', bugaccino.kpi(p_from - (p_to - p_from), p_from, p_version),
      'all_versions', (select coalesce(jsonb_agg(version order by string_to_array(version, '.')::int[] desc), '[]')
        from (select distinct version from public.bugaccino_events) v),
      'daily', (select jsonb_agg(jsonb_build_object('day', d.day,
          'players', coalesce(p.players, 0), 'runs', coalesce(r.runs, 0)) order by d.day)
        from days d
        left join (select at::date as day, count(distinct player_id) as players from ev group by 1) p using (day)
        left join (select at::date as day, count(*) as runs from runs group by 1) r using (day)),
      'devices', (select coalesce(jsonb_object_agg(name, total), '{}')
        from (select data ->> 'device' as name, count(*) as total from sessions group by 1) x),
      'sources', (select coalesce(jsonb_object_agg(name, total), '{}')
        from (select data ->> 'source' as name, count(*) as total from sessions group by 1 order by 2 desc limit 20) x),
      'funnel', jsonb_build_object(
        'visit', (select count(distinct session_id) from sessions),
        'run', (select count(distinct session_id) from runs),
        'minute', (select count(distinct session_id) from runs where seconds >= 60),
        'boss', (select count(distinct session_id) from ev where type = 'boss_reached'),
        'win', (select count(distinct session_id) from runs where result = 'win')),
      'upgrades', (select coalesce(jsonb_object_agg(name, total), '{}')
        from (select data ->> 'id' as name, count(*) as total from ev where type = 'upgrade_picked'
          group by 1 order by 2 desc limit 30) x),
      'killers', (select coalesce(jsonb_object_agg(killer, total), '{}')
        from (select killer, count(*) as total from runs where result = 'lose' and killer is not null
          group by 1 order by 2 desc limit 30) x),
      'versions', (select coalesce(jsonb_object_agg(version, total), '{}')
        from (select version, count(*) as total from runs group by 1) x),
      -- Przedziały po 30 s: { from: 0 } to rundy 0–29 s.
      'histogram', (select coalesce(jsonb_agg(jsonb_build_object('from', bin * 30, 'runs', total) order by bin), '[]')
        from (select seconds / 30 as bin, count(*) as total from runs where result is not null group by 1) x),
      -- dow: 1 = poniedziałek, 7 = niedziela; czas polski.
      'heatmap', (select coalesce(jsonb_agg(jsonb_build_object('dow', dow, 'hour', hour, 'sessions', total)), '[]')
        from (select extract(isodow from at)::int as dow, extract(hour from at)::int as hour, count(*) as total
          from sessions group by 1, 2) x),
      'recent_runs', (select coalesce(jsonb_agg(jsonb_build_object(
          'started_at', r.started_at, 'seconds', r.seconds, 'version', r.version, 'kills', r.kills,
          'level', r.level, 'result', r.result, 'killer', r.killer,
          'device', s.data ->> 'device', 'source', s.data ->> 'source') order by r.started_at desc), '[]')
        from recent r left join lateral (
          select data from public.bugaccino_events e
          where e.session_id = r.session_id and e.type = 'session_start' order by e.id limit 1) s on true)
    )
  );
end
$$;

-- Supabase domyślnie daje dostęp do funkcji każdemu, więc odbieramy go wprost.
revoke execute on function public.bugaccino_admin_stats(timestamptz, timestamptz, text) from public, anon;
grant execute on function public.bugaccino_admin_stats(timestamptz, timestamptz, text) to authenticated;
revoke execute on function bugaccino.runs_between(timestamptz, timestamptz, text),
  bugaccino.kpi(timestamptz, timestamptz, text) from public, anon;
grant execute on function bugaccino.runs_between(timestamptz, timestamptz, text),
  bugaccino.kpi(timestamptz, timestamptz, text) to authenticated;
