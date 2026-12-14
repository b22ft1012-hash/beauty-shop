-- Хамгаалалт-2: Supabase security advisor-ийн анхааруулгыг засах
-- 1) review_list view нь SECURITY DEFINER байсан (profiles-ийн RLS-ийг тойрч гарах эрсдэл).
--    Сэтгэгдэл бичигчийн нэрийг reviews хүснэгтэд хадгалж, view-г security_invoker болгоно.
alter table public.reviews add column if not exists reviewer text;

update public.reviews r
   set reviewer = coalesce(nullif(p.full_name, ''), 'Хэрэглэгч')
  from public.profiles p
 where p.id = r.user_id and r.reviewer is null;

create or replace function public.set_reviewer_name()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  select coalesce(nullif(full_name, ''), 'Хэрэглэгч') into new.reviewer
    from public.profiles where id = new.user_id;
  return new;
end $$;

drop trigger if exists reviews_set_reviewer on public.reviews;
create trigger reviews_set_reviewer before insert or update on public.reviews
  for each row execute function public.set_reviewer_name();

drop view if exists public.review_list;
create view public.review_list with (security_invoker = true) as
  select id, product_id, user_id, rating, comment, created_at,
         coalesce(reviewer, 'Хэрэглэгч') as reviewer
    from public.reviews;
grant select on public.review_list to anon, authenticated;

-- Хэрэглэгч reviewer нэрийг гараар өөрчилсөн ч trigger дахин profiles-оос тохируулна

-- 2) Trigger функцууд API-аар дуудагдах шаардлагагүй
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_reviewer_name() from public, anon, authenticated;

-- 3) Нэвтрээгүй хүн захиалга, админы функц дуудах шаардлагагүй
revoke execute on function public.create_order(jsonb, text, text) from public, anon;
revoke execute on function public.admin_users() from public, anon;
revoke execute on function public.set_user_role(uuid, text) from public, anon;
grant execute on function public.create_order(jsonb, text, text) to authenticated;
grant execute on function public.admin_users() to authenticated;
grant execute on function public.set_user_role(uuid, text) to authenticated;
