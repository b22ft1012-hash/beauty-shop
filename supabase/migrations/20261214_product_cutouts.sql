-- 3D дизайн: дэвсгэргүй (PNG/WebP cutout) зургийн холбоос
alter table public.products add column if not exists cutout_url text;
comment on column public.products.cutout_url is 'Дэвсгэргүй бүтээгдэхүүний зураг (нүүр хуудасны 3D carousel, карт). Хоосон бол image_url ашиглана.';

-- Олон эд зүйлтэй зургуудыг ганц бараатай зургаар солих
update public.products set image_url = 'https://images.unsplash.com/' || v.photo || '?auto=format&fit=crop&w=850&q=85'
from (values
  (2,'photo-1706170498499-235824fd317c'), (3,'photo-1763503839418-2b45c3d7a3c3'),
  (5,'photo-1623143445418-40c192fa3d11'), (6,'photo-1635263282145-253319c75fd4'),
  (9,'photo-1631214524115-9942bf927d4a'), (10,'photo-1713768704571-6aeb0d0e5105'),
  (16,'photo-1781344116880-029945a42b75')
) as v(id, photo) where products.id = v.id;

update public.products set cutout_url = '/cutouts/p' || id || '.webp'
where id in (1,2,3,4,5,6,7,8,9,10,11,12,15,16);

-- product_list view-д cutout_url нэмэх (шинэ багана төгсгөлд)
create or replace view public.product_list with (security_invoker = true) as
 select p.id, p.name, p.subtitle, p.description, p.category_id, p.brand_id, p.price, p.old_price, p.stock, p.image_url, p.tag, p.is_active, p.created_at,
    b.name as brand_name, c.name as category_name,
    round(avg(r.rating), 1) as avg_rating, (count(r.id))::integer as review_count,
    p.cutout_url
   from products p
     join categories c on c.id = p.category_id
     left join brands b on b.id = p.brand_id
     left join reviews r on r.product_id = p.id
  group by p.id, b.name, c.name;
