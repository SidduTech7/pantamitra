-- OPTIONAL future normalized schema (not used by the app today; use supabase/setup.sql instead).
-- Run in Supabase SQL editor when you add auth. Every table has Row Level Security: users see only their own rows.
create extension if not exists pgcrypto;
create table profiles (id uuid primary key references auth.users on delete cascade, name text, language text default 'te', place text, lat double precision, lon double precision, created_at timestamptz default now());
create table user_preferences (user_id uuid primary key references auth.users on delete cascade, notify_weather bool default true, notify_tasks bool default true, notify_diagnosis bool default true, voice_autoplay bool default true);
create table farms (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, name text not null, place text, created_at timestamptz default now());
create table farm_plots (id uuid primary key default gen_random_uuid(), farm_id uuid not null references farms on delete cascade, user_id uuid not null references auth.users on delete cascade, name text, crop_id text, acres numeric, planted_on date);
create table crop_records (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, plot_id uuid references farm_plots on delete cascade, crop_id text, stage int, note text, created_at timestamptz default now());
create table farm_activities (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, plot_id uuid references farm_plots on delete set null, type text check (type in ('irrigation','fertilizer','pesticide','disease','stage','note')), note text, at timestamptz default now());
create table plant_diagnoses (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, crop_id text, part text, report jsonb not null, created_at timestamptz default now());
create table diagnosis_images (id uuid primary key default gen_random_uuid(), diagnosis_id uuid not null references plant_diagnoses on delete cascade, user_id uuid not null references auth.users on delete cascade, storage_path text not null);
create table conversations (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, title text, created_at timestamptz default now());
create table messages (id uuid primary key default gen_random_uuid(), conversation_id uuid not null references conversations on delete cascade, user_id uuid not null references auth.users on delete cascade, role text check (role in ('user','assistant')), content text, created_at timestamptz default now());
create table weather_records (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users on delete cascade, lat double precision, lon double precision, fetched_at timestamptz default now(), payload jsonb);
create table notifications (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, kind text, body text, read bool default false, created_at timestamptz default now());
create table crops (id text primary key, name_te text, name_en text, category text);
create table knowledge_articles (id text primary key, title_te text, title_en text, body_te text, body_en text, reviewed_on date, sources jsonb);

do $$ declare t text; begin
  foreach t in array array['profiles','user_preferences','farms','farm_plots','crop_records','farm_activities','plant_diagnoses','diagnosis_images','conversations','messages','weather_records','notifications'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "own rows" on %I for all using (%s = auth.uid()) with check (%s = auth.uid())', t, case when t in ('profiles') then 'id' else 'user_id' end, case when t in ('profiles') then 'id' else 'user_id' end);
  end loop;
  alter table crops enable row level security; alter table knowledge_articles enable row level security;
  create policy "public read" on crops for select using (true); create policy "public read" on knowledge_articles for select using (true);
end $$;

