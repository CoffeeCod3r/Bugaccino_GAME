-- Usuwa tylko dane z dane-testowe.sql. Prawdziwych graczy i filmów nie rusza.
delete from public.bugaccino_events where player_id::text like '7e57da7a-0000-4000-8000-%';
delete from public.bugaccino_videos where number between 9001 and 9005;
