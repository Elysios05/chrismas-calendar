-- Lettre en retard (4 déc) : si le destinataire ouvre une case préparée avant que l'autre ait écrit,
-- l'autre peut encore écrire sa lettre UNE fois (création). Une lettre qui existait déjà quand la case
-- a été ouverte reste figée, comme avant.
create or replace function public.prepared_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare r record;
begin
  r := case when tg_op = 'DELETE' then old else new end;
  if tg_op = 'INSERT' then
    -- nouvelle lettre : toujours permise ; seul un écrasement (upsert sur une lettre existante) est contrôlé
    if exists (select 1 from public.prepared_content p
               where p.salon_id = new.salon_id and p.day = new.day and p.from_who = new.from_who)
       and public.prepared_frozen_in(new.salon_id, new.day, new.to_who) then
      raise exception 'CASE_FIGEE : la case % a déjà été ouverte par %, elle ne peut plus être modifiée', new.day, new.to_who
        using errcode = 'P0001';
    end if;
    return new;
  end if;
  if public.prepared_frozen_in(r.salon_id, r.day, r.to_who)
     or (tg_op = 'UPDATE' and public.prepared_frozen_in(old.salon_id, old.day, old.to_who)) then
    raise exception 'CASE_FIGEE : la case % a déjà été ouverte par %, elle ne peut plus être modifiée', r.day, r.to_who
      using errcode = 'P0001';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;

drop policy if exists prepared_insert on public.prepared_content;
create policy prepared_insert on public.prepared_content for insert to authenticated
  with check (salon_id = public.my_salon() and from_who = public.my_who() and to_who = public.partner_of(public.my_who()));
