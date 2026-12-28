const t = (...names: string[]) => names.map((n) => `${n} text not null default ''`).join(', ');
const stamps = 'created_at timestamptz not null default now(), updated_at timestamptz not null default now()';

/* 기존 홈페이지의 매물번호(936번까지)와 겹치지 않도록 새 매물은 1001번부터 시작한다 */
export const SCHEMA = `
create table if not exists settings (key text primary key, value jsonb not null);
create table if not exists sessions (token_hash text primary key, expires timestamptz not null);
create table if not exists hits (key text not null, at timestamptz not null default now());
create index if not exists hits_key on hits (key, at);
create table if not exists submissions (
  id serial primary key, status text not null default '새 접수', secret boolean not null default false,
  ${t('academy_name', 'name', 'phone', 'deal', 'category', 'subject', 'sido', 'sigungu', 'dong', 'detail_address', 'area', 'floor', 'total_floors', 'deposit', 'rent', 'premium', 'revenue', 'profit', 'students', 'description', 'admin_memo')},
  ${stamps});
create sequence if not exists listing_no start 1001;
create table if not exists listings (
  id integer primary key default nextval('listing_no'), status text not null default '숨김', progress text not null default '계약가능',
  ${t('title', 'category', 'subject', 'deal', 'sido', 'sigungu', 'dong', 'detail_address', 'vat', 'premium_mode', 'maintenance', 'students', 'profit', 'floor', 'total_floors', 'building_use', 'approved_on', 'move_in', 'parking', 'direction', 'description', 'owner_name', 'owner_phone', 'admin_memo')},
  sale_price integer, deposit integer, rent double precision, premium integer, area double precision,
  profit_public boolean not null default false, featured boolean not null default false, photo_mode text not null default 'none',
  ${stamps});
create index if not exists listings_place on listings (status, sido, sigungu, dong);
create table if not exists photos (
  id text primary key, path text not null, type text not null, sort integer not null default 0, is_public boolean not null default false,
  listing_id integer references listings (id) on delete set null, submission_id integer references submissions (id) on delete set null,
  created_at timestamptz not null default now());
create index if not exists photos_listing on photos (listing_id);
create index if not exists photos_submission on photos (submission_id);
create table if not exists leads (
  id serial primary key, stage text not null default '신규',
  ${t('source', 'name', 'phone', 'purpose', 'category', 'subject', 'wanted_region', 'budget', 'wanted_area', 'next_contact', 'message', 'memo')},
  ${stamps});
create table if not exists notices (id serial primary key, ${t('title', 'body')}, pinned boolean not null default false, ${stamps});
create table if not exists versions (
  id serial primary key, kind text not null, item_id integer not null default 0, data jsonb not null, photos text[] not null default '{}',
  created_at timestamptz not null default now());
create index if not exists versions_item on versions (kind, item_id, id desc);
create index if not exists versions_photos on versions using gin (photos);
alter table photos add column if not exists is_map boolean not null default false;
alter table listings add column if not exists map_source text not null default '';
alter table listings add column if not exists secret boolean not null default false;
alter table listings add column if not exists map_hidden boolean not null default false;
create table if not exists partners (
  id serial primary key, ${t('name', 'job', 'phone', 'place', 'url', 'style', 'color', 'photo', 'alt')},
  ad boolean not null default false, shown boolean not null default false, sort integer not null default 0, ${stamps});
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = current_schema() and table_name = 'leads' and column_name = 'from_site') then
    alter table leads add column from_site boolean not null default false;
    update leads set from_site = true where source = '홈페이지';
  end if;
end $$;
`;
