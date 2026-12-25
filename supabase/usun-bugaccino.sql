-- UWAGA: kasuje wszystkie statystyki Bugaccino, bez możliwości cofnięcia.
-- Innych tabel w projekcie nie rusza.
drop function if exists public.bugaccino_admin_stats(timestamptz, timestamptz, text);
drop function if exists public.bugaccino_admin_runs(timestamptz, timestamptz, text);
drop function if exists public.bugaccino_admin_videos();
drop table if exists public.bugaccino_videos;
drop table if exists public.bugaccino_events;
drop schema if exists bugaccino cascade;
