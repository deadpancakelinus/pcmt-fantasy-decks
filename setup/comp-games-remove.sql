-- Comp games tracking removed (Dec 1 2026): the backend page is gone and the HenrikDev key is kept for the 4K/5K job
-- (setup/multikills-riot.sql). This stops the job and drops the function. Safe to run again.
-- The stored games (riot_comp_games, riot_comp_status) are kept; drop those two tables too if they're not wanted.
select cron.unschedule(jobid) from cron.job where jobname = 'pcmt-comp-games';
drop function if exists public.fb_comp_fetch(int, text);
