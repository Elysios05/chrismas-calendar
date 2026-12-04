-- Lettre contre lettre (décision d'Alexandre, 4 déc) : dans une case préparée, on ne lit la lettre reçue
-- qu'après avoir écrit la sienne pour l'autre (message non vide). L'auteur lit toujours la sienne.
-- Fonction « security definer » : une sous-requête sur la même table dans la règle bouclerait (RLS récursive).
create or replace function public.a_ecrit_sa_lettre(p_salon uuid, p_day int) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.prepared_content m
                 where m.salon_id = p_salon and m.day = p_day and m.from_who = public.my_who()
                   and btrim(coalesce(m.message, '')) <> '')
$$;
revoke execute on function public.a_ecrit_sa_lettre(uuid, int) from public, anon;
grant execute on function public.a_ecrit_sa_lettre(uuid, int) to authenticated, service_role;

drop policy if exists prepared_read on public.prepared_content;
create policy prepared_read on public.prepared_content for select to authenticated using (
  salon_id = public.my_salon() and (
    from_who = public.my_who()
    or (to_who = public.my_who() and day <= public.advent_today()
        and public.a_ecrit_sa_lettre(salon_id, day))));
