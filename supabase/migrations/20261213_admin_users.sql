-- =============================================================
-- Хамгаалалт-2: Админы хэрэглэгч удирдах функцууд
-- auth.users хүснэгт (имэйл) нь frontend-д хаалттай тул SECURITY DEFINER функцээр,
-- зөвхөн is_admin() үнэн үед өгөгдөл буцаана.
-- =============================================================

-- Хэрэглэгчдийн жагсаалт + захиалгын тоо, нийт худалдан авалт
create or replace function public.admin_users()
returns table (id uuid, email text, full_name text, phone text, role text, created_at timestamptz,
               order_count bigint, total_spent bigint)
language plpgsql security definer stable set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Зөвхөн админ'; end if;
  return query
    select p.id, u.email::text, p.full_name, p.phone, p.role, p.created_at,
           count(o.id) as order_count,
           coalesce(sum(o.total) filter (where o.status in ('paid','shipped')), 0)::bigint as total_spent
    from profiles p
    join auth.users u on u.id = p.id
    left join orders o on o.user_id = p.id
    group by p.id, u.email
    order by p.created_at desc;
end;
$$;

-- Хэрэглэгчийн эрхийг солих (өөрийн админ эрхийг хасахыг хориглоно)
create or replace function public.set_user_role(target uuid, new_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Зөвхөн админ'; end if;
  if new_role not in ('user', 'admin') then raise exception 'Буруу эрх'; end if;
  if target = auth.uid() and new_role <> 'admin' then raise exception 'Өөрийн админ эрхийг хасах боломжгүй'; end if;
  update profiles set role = new_role where id = target;
end;
$$;

revoke execute on function public.admin_users() from public, anon;
revoke execute on function public.set_user_role(uuid, text) from public, anon;
grant execute on function public.admin_users() to authenticated;
grant execute on function public.set_user_role(uuid, text) to authenticated;
