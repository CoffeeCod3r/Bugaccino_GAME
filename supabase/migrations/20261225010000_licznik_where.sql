-- API Supabase odrzuca UPDATE bez WHERE, także w wyzwalaczach, więc licznik limitów wskazuje swój jedyny wiersz.

create or replace function bugaccino.count_added() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  added int := (select count(*) from added_rows);
  used bugaccino.usage;
begin
  update bugaccino.usage set
    today = case when day = current_date then today + added else added end,
    day = current_date,
    total = total + added
  where only_row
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

create or replace function bugaccino.count_deleted() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update bugaccino.usage set total = total - (select count(*) from deleted_rows) where only_row;
  return null;
end
$$;
