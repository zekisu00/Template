create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  role text not null default 'visitor' check (role in ('admin', 'editor', 'visitor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.artworks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  image_url text not null,
  category_id uuid references public.categories (id) on delete set null,
  published boolean not null default false,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint artworks_featured_must_be_published check (not featured or published)
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint news_published_has_date check (not published or published_at is not null)
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 254),
  subject text not null check (char_length(subject) between 1 and 200),
  message text not null check (char_length(message) between 10 and 5000),
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_activity (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  entity text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists artworks_category_id_idx on public.artworks (category_id);
create index if not exists artworks_public_created_idx on public.artworks (published, created_at desc);
create index if not exists artworks_featured_idx on public.artworks (featured) where featured;
create index if not exists news_public_created_idx on public.news (published, published_at desc);
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);
create index if not exists contact_messages_unread_idx on public.contact_messages (read) where not read;
create index if not exists admin_activity_created_idx on public.admin_activity (created_at desc);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at before update on public.profiles
for each row execute function public.touch_updated_at();
drop trigger if exists categories_touch_updated_at on public.categories;
create trigger categories_touch_updated_at before update on public.categories
for each row execute function public.touch_updated_at();
drop trigger if exists artworks_touch_updated_at on public.artworks;
create trigger artworks_touch_updated_at before update on public.artworks
for each row execute function public.touch_updated_at();
drop trigger if exists news_touch_updated_at on public.news;
create trigger news_touch_updated_at before update on public.news
for each row execute function public.touch_updated_at();

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('admin', 'editor')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''), 'visitor')
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function public.log_admin_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  before_row jsonb;
  after_row jsonb;
  target_row jsonb;
begin
  if auth.uid() is null then
    if tg_op = 'DELETE' then return old; else return new; end if;
  end if;
  if tg_op <> 'INSERT' then before_row = to_jsonb(old); end if;
  if tg_op <> 'DELETE' then after_row = to_jsonb(new); end if;
  target_row = coalesce(after_row, before_row);

  insert into public.admin_activity (actor_id, action, entity, entity_id, details)
  values (
    auth.uid(),
    tg_op,
    tg_table_name,
    coalesce(target_row ->> 'id', target_row ->> 'key'),
    jsonb_build_object('title', coalesce(target_row ->> 'title', target_row ->> 'name', target_row ->> 'key', ''))
  );
  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$$;

drop trigger if exists artworks_activity_log on public.artworks;
create trigger artworks_activity_log after insert or update or delete on public.artworks
for each row execute function public.log_admin_activity();
drop trigger if exists categories_activity_log on public.categories;
create trigger categories_activity_log after insert or update or delete on public.categories
for each row execute function public.log_admin_activity();
drop trigger if exists news_activity_log on public.news;
create trigger news_activity_log after insert or update or delete on public.news
for each row execute function public.log_admin_activity();
drop trigger if exists site_settings_activity_log on public.site_settings;
create trigger site_settings_activity_log after insert or update or delete on public.site_settings
for each row execute function public.log_admin_activity();
drop trigger if exists contact_messages_activity_log on public.contact_messages;
create trigger contact_messages_activity_log after update or delete on public.contact_messages
for each row execute function public.log_admin_activity();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.artworks enable row level security;
alter table public.news enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings enable row level security;
alter table public.admin_activity enable row level security;

drop policy if exists "Staff and owners can read profiles" on public.profiles;
create policy "Staff and owners can read profiles" on public.profiles
for select to authenticated using (id = (select auth.uid()) or (select public.is_staff()));
drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles" on public.profiles
for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories
for select to anon, authenticated using (true);
drop policy if exists "Staff manage categories" on public.categories;
create policy "Staff manage categories" on public.categories
for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Public can read published artworks" on public.artworks;
create policy "Public can read published artworks" on public.artworks
for select to anon, authenticated using (published or (select public.is_staff()));
drop policy if exists "Staff manage artworks" on public.artworks;
create policy "Staff manage artworks" on public.artworks
for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

drop policy if exists "Public can read published news" on public.news;
create policy "Public can read published news" on public.news
for select to anon, authenticated using (published or (select public.is_staff()));
drop policy if exists "Staff manage news" on public.news;
create policy "Staff manage news" on public.news
for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

drop policy if exists "Anyone can send contact messages" on public.contact_messages;
create policy "Anyone can send contact messages" on public.contact_messages
for insert to anon, authenticated with check (true);
drop policy if exists "Staff can read contact messages" on public.contact_messages;
create policy "Staff can read contact messages" on public.contact_messages
for select to authenticated using ((select public.is_staff()));
drop policy if exists "Staff can mark messages read" on public.contact_messages;
create policy "Staff can mark messages read" on public.contact_messages
for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
drop policy if exists "Admins can delete contact messages" on public.contact_messages;
create policy "Admins can delete contact messages" on public.contact_messages
for delete to authenticated using ((select public.is_admin()));

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings" on public.site_settings
for select to anon, authenticated using (true);
drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings" on public.site_settings
for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Staff can read admin activity" on public.admin_activity;
create policy "Staff can read admin activity" on public.admin_activity
for select to authenticated using ((select public.is_staff()));

insert into public.categories (name, slug, description) values
  ('山與日輪', 'mountains-and-sun', '山岳、日輪與季節流轉的景象。'),
  ('海浪與潮汐', 'waves-and-tides', '海洋、浪花與海岸線的版畫創作。'),
  ('花鳥風月', 'flowers-and-birds', '花木、飛鳥與自然生靈。')
on conflict (slug) do nothing;

insert into public.artworks (title, slug, description, image_url, category_id, published, featured)
select '赤富士・晨光', 'red-fuji-dawn', '日輪初升，山稜仍留著夜色。以傳統木刻套色為靈感，讓富士的輪廓停在海潮抵岸之前。', '/artworks/fuji.svg', id, true, true
from public.categories where slug = 'mountains-and-sun'
on conflict (slug) do nothing;
insert into public.artworks (title, slug, description, image_url, category_id, published, featured)
select '潮目・其一', 'tide-line-one', '浪不是一道牆，而是一段還在前進的時間。靛藍刻線之間，留給白色一個呼吸的地方。', '/artworks/waves.svg', id, true, true
from public.categories where slug = 'waves-and-tides'
on conflict (slug) do nothing;
insert into public.artworks (title, slug, description, image_url, category_id, published, featured)
select '花信・風來', 'blossom-on-the-wind', '枝椏在風裡轉身，花瓣便有了方向。朱紅與和紙米白，記錄一場短暫的春日。', '/artworks/cherry.svg', id, true, true
from public.categories where slug = 'flowers-and-birds'
on conflict (slug) do nothing;
insert into public.artworks (title, slug, description, image_url, category_id, published, featured)
select '渡海・白鶴', 'crane-over-the-sea', '暮色落在遠山之前，一隻白鶴穿過群青色的海面。以留白刻出安靜的飛行。', '/artworks/crane.svg', id, true, false
from public.categories where slug = 'flowers-and-birds'
on conflict (slug) do nothing;

insert into public.news (id, title, body, published, published_at) values
  ('afcb58b7-60ce-4b9e-95bf-03e22e3a8b31', '新浮世工作室，正式開張。', '從第一張木版開始，我們的當代版畫工作室正式與大家見面。歡迎走進作品集，看看正在成形的風景。', true, now() - interval '3 days'),
  ('f5e88143-2b9a-4a46-9e97-49bcf3c532b1', '春日套色作品，一期展出中。', '以山海與花木為題的新作，已經在作品集中亮相。每一幅都是對手工刻印與當下風景的一次回應。', true, now() - interval '1 day')
on conflict (id) do nothing;

insert into public.site_settings (key, value) values
  ('site_name', '一株浮世'),
  ('hero_title', '在浪之間，看見新世界。'),
  ('hero_subtitle', '拾起木刻版畫的精神，以今日的色彩與線條，刻畫一場仍在發生的浮世。'),
  ('hero_image', '/artworks/fuji.svg'),
  ('story', '承襲浮世繪的木刻精神，我們以當代的眼光重新雕琢山海、自然與城市日常。讓古老技藝繼續生長，讓每一張版畫，都成為這個時代的風景。'),
  ('contact_email', 'hello@neo-ukiyo.art'),
  ('instagram', 'https://instagram.com/')
on conflict (key) do nothing;

update public.site_settings set value = '一株浮世', updated_at = now()
where key = 'site_name' and value = '新浮世';
update public.site_settings set value = 'yichustudio@gmail.com', updated_at = now()
where key = 'contact_email' and value = 'hello@neo-ukiyo.art';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('artworks', 'artworks', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = 10485760, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view artwork images" on storage.objects;
create policy "Public can view artwork images" on storage.objects
for select to anon, authenticated using (bucket_id = 'artworks');
drop policy if exists "Staff can upload artwork images" on storage.objects;
create policy "Staff can upload artwork images" on storage.objects
for insert to authenticated with check (bucket_id = 'artworks' and (select public.is_staff()));
drop policy if exists "Staff can update artwork images" on storage.objects;
create policy "Staff can update artwork images" on storage.objects
for update to authenticated using (bucket_id = 'artworks' and (select public.is_staff()))
with check (bucket_id = 'artworks' and (select public.is_staff()));
drop policy if exists "Staff can delete artwork images" on storage.objects;
create policy "Staff can delete artwork images" on storage.objects
for delete to authenticated using (bucket_id = 'artworks' and (select public.is_staff()));

grant usage on schema public to anon, authenticated;
grant select on public.artworks, public.categories, public.news, public.site_settings to anon, authenticated;
grant select, insert, update, delete on public.artworks, public.categories, public.news to authenticated;
grant select, insert on public.contact_messages to anon, authenticated;
grant select, delete on public.contact_messages to authenticated;
revoke update on public.contact_messages from authenticated;
grant update (read) on public.contact_messages to authenticated;
grant select on public.profiles to authenticated;
grant update, insert, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.site_settings to authenticated;
grant select on public.admin_activity to authenticated;
revoke all on function public.create_profile_for_new_user() from public, anon, authenticated;
revoke all on function public.log_admin_activity() from public, anon, authenticated;
revoke all on function public.is_staff() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_staff(), public.is_admin() to authenticated;
