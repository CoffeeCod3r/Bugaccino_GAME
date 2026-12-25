-- Tylko odczyt. Co w projekcie może zobaczyć lub zmienić ktoś, kto zna klucz publiczny (rola anon).
-- Uruchom przed wpisaniem klucza do gry. „ŹLE” trzeba naprawić, „SPRAWDŹ” obejrzeć.
select n.nspname || '.' || c.relname as obiekt,
  case
    when c.relkind in ('v', 'm') then 'SPRAWDŹ: widok dostępny dla każdego, może omijać RLS'
    when not c.relrowsecurity then 'ŹLE: brak RLS, każdy może ruszać dane'
    else 'SPRAWDŹ: zasady RLS dla anonima: ' || p.zasady
  end as ocena
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
left join lateral (
  select string_agg(policyname || ' (' || cmd || ')', ', ') as zasady from pg_policies
  where schemaname = n.nspname and tablename = c.relname and roles && array['anon', 'public']::name[]
) p on true
where n.nspname in ('public', 'graphql_public') and c.relkind in ('r', 'p', 'v', 'm')
  and (has_table_privilege('anon', c.oid, 'SELECT, INSERT, UPDATE, DELETE')
    or has_any_column_privilege('anon', c.oid, 'SELECT, INSERT, UPDATE'))
  and (c.relkind in ('v', 'm') or not c.relrowsecurity or p.zasady is not null)
union all
select n.nspname || '.' || f.proname || '()', 'SPRAWDŹ: funkcja omijająca RLS, dostępna dla każdego'
from pg_proc f join pg_namespace n on n.oid = f.pronamespace
where n.nspname = 'public' and f.prosecdef and f.prorettype <> 'trigger'::regtype
  and has_function_privilege('anon', f.oid, 'EXECUTE')
order by 2 desc, 1;
