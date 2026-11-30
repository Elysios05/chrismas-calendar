-- =====================================================================
-- 0008 — Notification du matin (décision d'Alexandre, 30 nov 2026)
-- Chaque matin de décembre (1er → 24), vers 7 h 05 heure de Paris, une notification annonce la case
-- du jour à chaque appareil abonné aux rappels : « 🐧 Case 5 ouverte ! 🎨 Pictionary de Noël en direct… ».
-- Même Edge Function que les rappels du soir (`rappel-veille`), appelée avec { "kind": "matin" }.
-- Ré-exécutable.
-- =====================================================================

-- Le journal des envois accepte le type « matin » (un envoi par salon, jour et personne)
alter table public.reminder_log drop constraint if exists reminder_log_kind_check;
alter table public.reminder_log add constraint reminder_log_kind_check check (kind in ('rappel', 'relance', 'matin'));

-- Qui prévenir ce matin ? Toutes les personnes abonnées, salon par salon, avec la case du jour de leur salon.
-- Hors test (p_day / p_force) : seulement en décembre, du 1er au 24, entre 7 h et 9 h (heure du réglage,
-- Paris par défaut), et une seule fois par jour et par personne (reminder_log).
create or replace function public.matin_targets(p_day int default null, p_force boolean default false)
returns table (day int, who text, kind text, endpoint text, p256dh text, auth text,
               salon_id uuid, prenom text, prenom_autre text)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare
  tz text := coalesce((select s.timezone from public.app_settings s where s.id = 1), 'Europe/Paris');
  local timestamp := now() at time zone tz;
begin
  if p_day is null and not p_force then
    if extract(month from local) <> 12 or extract(day from local) > 24 then return; end if;
    if local::time < time '07:00' or local::time >= time '09:00' then return; end if;
  end if;

  return query
  select j.jour, pr.who, 'matin'::text, s.endpoint, s.p256dh, s.auth, pr.salon_id,
         sa.config -> 'joueurs' -> pr.who ->> 'prenom',
         sa.config -> 'joueurs' -> public.partner_of(pr.who) ->> 'prenom'
  from public.profiles pr
  join public.salons sa on sa.id = pr.salon_id
  join public.push_subscriptions s on s.salon_id = pr.salon_id and s.who = pr.who
  cross join lateral (select coalesce(p_day, public.salon_today(pr.salon_id)) as jour) j
  where j.jour between 1 and 24
    and (p_force or not exists (
          select 1 from public.reminder_log l
          where l.salon_id = pr.salon_id and l.day = j.jour and l.who = pr.who and l.kind = 'matin'));
end $$;
revoke execute on function public.matin_targets(int, boolean) from public, anon, authenticated;
grant execute on function public.matin_targets(int, boolean) to service_role;

-- Appel de l'Edge Function par pg_cron (mêmes secrets du coffre que les rappels du soir : project_url,
-- rappel_cron_secret — voir supabase/cron_rappel.sql). plpgsql : rien n'est vérifié avant l'appel,
-- donc la migration passe aussi sans coffre (tests locaux).
create or replace function public.call_rappel_matin() returns bigint
language plpgsql security definer set search_path = public as $fn$
declare r bigint;
begin
  execute $q$
    select net.http_post(
      url     := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/rappel-veille',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'rappel_cron_secret')),
      body    := '{"kind": "matin"}'::jsonb,
      timeout_milliseconds := 20000)
  $q$ into r;
  return r;
end $fn$;
revoke execute on function public.call_rappel_matin() from public, anon, authenticated;

-- Planification : 6 h 05 et 7 h 05 UTC (= 7 h 05 à Paris en hiver ; la 2e passe ne renvoie rien grâce au
-- journal, elle rattrape seulement un échec). Rien si pg_cron n'est pas installé (tests locaux).
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'matin-case-du-jour';
    perform cron.schedule('matin-case-du-jour', '5 6,7 * * *', 'select public.call_rappel_matin()');
  end if;
end $$;
