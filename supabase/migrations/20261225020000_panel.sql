-- Bugaccino: panel admina (etap 2). Filmy z TikToka, eksport rund i sprawiedliwsze porównanie z poprzednim okresem.

-- ---------------------------------------------------------------- filmy

create table public.bugaccino_videos (
  id bigint generated always as identity primary key,
  number int not null unique check (number between 1 and 9999),
  published_on date not null check (published_on between '2020-01-01' and '2100-01-01'),
  views int not null default 0 check (views >= 0),
  likes int not null default 0 check (likes >= 0),
  comments int not null default 0 check (comments >= 0),
  followers int not null default 0 check (followers >= 0)
);

alter table public.bugaccino_videos enable row level security;
revoke all on public.bugaccino_videos from public, anon, authenticated;
grant select, insert, update, delete on public.bugaccino_videos to authenticated;
create policy "admin zarządza filmami" on public.bugaccino_videos for all to authenticated
  using ((select bugaccino.is_admin())) with check ((select bugaccino.is_admin()));

-- Filmy razem z liczbą graczy w dniu publikacji oraz w pierwszych 3 i 7 dniach (czas polski).
create function public.bugaccino_admin_videos() returns jsonb
language plpgsql stable set search_path = '' as $$
begin
  if not bugaccino.is_admin() then
    raise exception 'Brak dostępu' using errcode = '42501';
  end if;

  return (
    select coalesce(jsonb_agg(to_jsonb(v) || to_jsonb(p) order by v.number desc), '[]')
    from public.bugaccino_videos v
    cross join lateral (
      select
        count(distinct player_id) filter (where e.created_at < (v.published_on + 1)::timestamp at time zone 'Europe/Warsaw') as players_1,
        count(distinct player_id) filter (where e.created_at < (v.published_on + 3)::timestamp at time zone 'Europe/Warsaw') as players_3,
        count(distinct player_id) as players_7
      from public.bugaccino_events e
      where e.created_at >= v.published_on::timestamp at time zone 'Europe/Warsaw'
        and e.created_at < (v.published_on + 7)::timestamp at time zone 'Europe/Warsaw'
    ) p
  );
end
$$;

-- ---------------------------------------------------------------- eksport CSV

-- Wszystkie rundy z zakresu, od najstarszej, z ulepszeniami w kolejności wyboru.
create function public.bugaccino_admin_runs(p_from timestamptz, p_to timestamptz, p_version text default null) returns jsonb
language plpgsql stable set search_path = '' as $$
begin
  if not bugaccino.is_admin() then
    raise exception 'Brak dostępu' using errcode = '42501';
  end if;
  if p_from >= p_to or p_to - p_from > interval '400 days' then
    raise exception 'Nieprawidłowy zakres dat' using errcode = '22023';
  end if;

  return (
    select coalesce(jsonb_agg(to_jsonb(r) || jsonb_build_object(
      'device', s.data ->> 'device', 'source', s.data ->> 'source', 'upgrades', u.upgrades) order by r.started_at), '[]')
    from bugaccino.runs_between(p_from, p_to, p_version) r
    left join lateral (
      select data from public.bugaccino_events e
      where e.session_id = r.session_id and e.type = 'session_start' order by e.id limit 1) s on true
    left join lateral (
      select string_agg(e.data ->> 'id', ' ' order by e.id) as upgrades from public.bugaccino_events e
      where e.session_id = r.session_id and e.type = 'upgrade_picked' and (e.data ->> 'run')::int = r.run) u on true
  );
end
$$;

-- ---------------------------------------------------------------- podsumowania

-- Ta sama funkcja co wcześniej, zmienia się tylko kpi_previous. p_version = null oznacza wszystkie wersje.
create or replace function public.bugaccino_admin_stats(p_from timestamptz, p_to timestamptz, p_version text default null) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  -- Poprzedni okres ma tyle samo dni i kończy się o tej samej godzinie: dziś do 14:00 to wczoraj do 14:00.
  local_from timestamp := p_from at time zone 'Europe/Warsaw';
  local_to timestamp := p_to at time zone 'Europe/Warsaw';
  days int := (local_to - interval '1 microsecond')::date - local_from::date + 1;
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
      'kpi_previous', bugaccino.kpi((local_from - make_interval(days => days)) at time zone 'Europe/Warsaw',
        (local_to - make_interval(days => days)) at time zone 'Europe/Warsaw', p_version),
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

revoke execute on function public.bugaccino_admin_videos(),
  public.bugaccino_admin_runs(timestamptz, timestamptz, text) from public, anon;
grant execute on function public.bugaccino_admin_videos(),
  public.bugaccino_admin_runs(timestamptz, timestamptz, text) to authenticated;
