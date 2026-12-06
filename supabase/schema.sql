-- =============================================================
-- Nhật ký giao dịch — Supabase schema
-- Chạy toàn bộ file này trong Supabase Dashboard → SQL Editor.
-- Chạy lại nhiều lần an toàn (idempotent).
-- =============================================================

-- ---------- PROFILES ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- TRADING ACCOUNTS ----------
create table if not exists public.trading_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  broker text,
  market_type text not null default 'forex',
  currency text not null default 'USD',
  initial_balance numeric(18, 2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.account_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  account_id uuid not null references public.trading_accounts (id) on delete cascade,
  type text not null check (type in ('deposit', 'withdraw')),
  amount numeric(18, 2) not null check (amount > 0),
  occurred_at date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

-- ---------- TRADES ----------
create table if not exists public.trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  account_id uuid references public.trading_accounts (id) on delete set null,
  asset text not null,
  traded_at timestamptz not null default now(),
  trend_small_tf text,
  trend_small text,
  timeframe text,
  result text not null default 'open' check (result in ('win', 'loss', 'breakeven', 'open')),
  side text not null check (side in ('buy', 'sell')),
  entry numeric(20, 8),
  stop_loss numeric(20, 8),
  take_profit numeric(20, 8),
  trend_large_tf text,
  trend_large text,
  volatility_pattern text,
  psychology text,
  is_standard_setup boolean not null default false,
  entry_factors text[] not null default '{}',
  probability smallint check (probability between 0 and 100),
  hit_2r boolean not null default false,
  hit_3r boolean not null default false,
  moved_entry_at_1_5r boolean not null default false,
  risk_reward numeric(8, 2),
  rr_achieved numeric(8, 2),
  mae_r numeric(8, 2) check (mae_r >= 0),
  mfe_r numeric(8, 2) check (mfe_r >= 0),
  rules_followed text[] not null default '{}',
  rules_total smallint not null default 0 check (rules_total >= 0),
  is_news_trade boolean not null default false,
  needs_review boolean not null default false,
  external_ticket text,
  exit_price numeric(20, 8),
  closed_at timestamptz,
  exit_type text check (exit_type in ('tp', 'sl', 'breakeven', 'trailing_stop', 'early_profit', 'early_cut')),
  pnl numeric(18, 2),
  note text,
  screenshot_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint closed_trade_has_r check (result = 'open' or rr_achieved is not null or needs_review),
  constraint trades_external_ticket_unique unique (user_id, account_id, external_ticket)
);

-- Nâng cấp cho DB đã chạy schema bản cũ (nhập lệnh từ báo cáo MT5)
alter table public.trades add column if not exists needs_review boolean not null default false;
alter table public.trades add column if not exists external_ticket text;
alter table public.trades add column if not exists exit_price numeric(20, 8);
alter table public.trades add column if not exists closed_at timestamptz;
alter table public.trades add column if not exists exit_type text
  check (exit_type in ('tp', 'sl', 'breakeven', 'trailing_stop', 'early_profit', 'early_cut'));
alter table public.trades drop constraint if exists closed_trade_has_r;
alter table public.trades add constraint closed_trade_has_r check (result = 'open' or rr_achieved is not null or needs_review);
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'trades_external_ticket_unique') then
    alter table public.trades add constraint trades_external_ticket_unique unique (user_id, account_id, external_ticket);
  end if;
end $$;

create index if not exists trades_user_traded_at_idx on public.trades (user_id, traded_at desc);
create index if not exists trades_account_idx on public.trades (account_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trades_touch_updated_at on public.trades;
create trigger trades_touch_updated_at
  before update on public.trades
  for each row execute function public.touch_updated_at();

-- ---------- PAGE 3: RULES + REVIEWS ----------
create table if not exists public.trading_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  content text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.trading_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  period_start date not null,
  period_end date not null,
  discipline_score smallint check (discipline_score between 1 and 10),
  went_well text,
  to_improve text,
  created_at timestamptz not null default now()
);

-- ---------- PAGE 4: NEWS (shared, written by GitHub Action) ----------
create table if not exists public.news_items (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  external_id text not null,
  kind text not null check (kind in ('article', 'event', 'market')),
  title text not null,
  url text,
  summary text,
  published_at timestamptz,
  currency text,
  impact text,
  auto_bias text check (auto_bias in ('bullish', 'bearish', 'neutral')),
  data jsonb not null default '{}'::jsonb,
  fetched_at timestamptz not null default now(),
  unique (source, external_id)
);

create index if not exists news_items_published_idx on public.news_items (published_at desc);

create table if not exists public.news_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  news_id uuid not null references public.news_items (id) on delete cascade,
  asset text,
  bias text not null check (bias in ('bullish', 'bearish', 'neutral')),
  note text,
  created_at timestamptz not null default now(),
  unique (user_id, news_id)
);

-- =============================================================
-- AI (Claude Code + gói Pro, chạy trong GitHub Actions)
-- =============================================================
alter table public.news_items add column if not exists ai_bias text check (ai_bias in ('bullish', 'bearish', 'neutral'));
alter table public.news_items add column if not exists ai_summary text;
alter table public.news_items add column if not exists ai_assets text[];

-- Ai được bấm "Phân tích" (tiêu hao hạn mức gói Pro của chủ repo). Thêm bằng SQL, xem README.
create table if not exists public.ai_operators (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.market_analyses (
  id uuid primary key default gen_random_uuid(),
  trigger text not null check (trigger in ('manual', 'schedule')),
  headline text not null,
  overview text not null,
  sentiment text not null check (sentiment in ('risk_on', 'risk_off', 'mixed')),
  assets jsonb not null default '[]'::jsonb,
  risks text[] not null default '{}',
  upcoming text[] not null default '{}',
  news_reviewed int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists market_analyses_created_idx on public.market_analyses (created_at desc);

create table if not exists public.analysis_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'running', 'done', 'failed')),
  analysis_id uuid references public.market_analyses (id) on delete set null,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists analysis_requests_created_idx on public.analysis_requests (created_at desc);

-- Chặn bấm liên tục: tối đa 1 yêu cầu mỗi 10 phút (toàn hệ thống) để giữ hạn mức gói Pro.
create or replace function public.enforce_analysis_cooldown()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (
    select 1 from public.analysis_requests
    where created_at > now() - interval '10 minutes' and status in ('pending', 'running', 'done')
  ) then
    raise exception 'Vừa có một lần phân tích trong 10 phút qua. Vui lòng chờ.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists analysis_requests_cooldown on public.analysis_requests;
create trigger analysis_requests_cooldown
  before insert on public.analysis_requests
  for each row execute function public.enforce_analysis_cooldown();

-- Gửi repository_dispatch tới GitHub. Token GitHub nằm trong Supabase Vault, không lộ ra trình duyệt.
create extension if not exists pg_net with schema extensions;

create or replace function public.dispatch_analysis_workflow()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  github_token text;
  github_repo text;
begin
  select decrypted_secret into github_token from vault.decrypted_secrets where name = 'github_dispatch_token';
  select decrypted_secret into github_repo from vault.decrypted_secrets where name = 'github_repo';
  if github_token is null or github_repo is null then
    update public.analysis_requests set status = 'failed', error = 'Chưa cấu hình github_dispatch_token / github_repo trong Vault'
    where id = new.id;
    return new;
  end if;

  perform net.http_post(
    url := format('https://api.github.com/repos/%s/dispatches', github_repo),
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || github_token,
      'Accept', 'application/vnd.github+json',
      'User-Agent', 'trading-journal',
      'X-GitHub-Api-Version', '2022-11-28'
    ),
    body := jsonb_build_object('event_type', 'market-analysis', 'client_payload', jsonb_build_object('request_id', new.id))
  );
  return new;
end;
$$;

drop trigger if exists analysis_requests_dispatch on public.analysis_requests;
create trigger analysis_requests_dispatch
  after insert on public.analysis_requests
  for each row execute function public.dispatch_analysis_workflow();

-- Yêu cầu lấy tin ngay (nút "Cập nhật tin" trên web) — gọi GitHub Actions qua repository_dispatch.
create table if not exists public.news_refresh_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'running', 'done', 'failed')),
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists news_refresh_requests_created_idx on public.news_refresh_requests (created_at desc);

create or replace function public.enforce_news_refresh_cooldown()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (
    select 1 from public.news_refresh_requests
    where created_at > now() - interval '2 minutes' and status in ('pending', 'running', 'done')
  ) then
    raise exception 'Tin vừa được cập nhật trong 2 phút qua. Vui lòng chờ.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists news_refresh_cooldown on public.news_refresh_requests;
create trigger news_refresh_cooldown
  before insert on public.news_refresh_requests
  for each row execute function public.enforce_news_refresh_cooldown();

create or replace function public.dispatch_news_refresh()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  github_token text;
  github_repo text;
begin
  select decrypted_secret into github_token from vault.decrypted_secrets where name = 'github_dispatch_token';
  select decrypted_secret into github_repo from vault.decrypted_secrets where name = 'github_repo';
  if github_token is null or github_repo is null then
    update public.news_refresh_requests set status = 'failed', error = 'Chưa cấu hình github_dispatch_token / github_repo trong Supabase Vault'
    where id = new.id;
    return new;
  end if;
  perform net.http_post(
    url := format('https://api.github.com/repos/%s/dispatches', github_repo),
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || github_token,
      'Accept', 'application/vnd.github+json',
      'User-Agent', 'trading-journal',
      'X-GitHub-Api-Version', '2022-11-28'
    ),
    body := jsonb_build_object('event_type', 'fetch-news', 'client_payload', jsonb_build_object('request_id', new.id))
  );
  return new;
end;
$$;

drop trigger if exists news_refresh_dispatch on public.news_refresh_requests;
create trigger news_refresh_dispatch
  after insert on public.news_refresh_requests
  for each row execute function public.dispatch_news_refresh();

-- =============================================================
-- ROW LEVEL SECURITY — mỗi user chỉ thấy dữ liệu của chính mình
-- =============================================================
alter table public.profiles enable row level security;
alter table public.trading_accounts enable row level security;
alter table public.account_transactions enable row level security;
alter table public.trades enable row level security;
alter table public.trading_rules enable row level security;
alter table public.trading_reviews enable row level security;
alter table public.news_items enable row level security;
alter table public.news_reviews enable row level security;
alter table public.ai_operators enable row level security;
alter table public.market_analyses enable row level security;
alter table public.analysis_requests enable row level security;
alter table public.news_refresh_requests enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['trading_accounts', 'account_transactions', 'trades', 'trading_rules', 'trading_reviews', 'news_reviews']
  loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format(
      'create policy "own rows" on public.%I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())',
      t
    );
  end loop;
end $$;

-- AI: mọi user đăng nhập đọc được bản phân tích; chỉ operator được gửi yêu cầu.
drop policy if exists "own operator row" on public.ai_operators;
create policy "own operator row" on public.ai_operators
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "read analyses" on public.market_analyses;
create policy "read analyses" on public.market_analyses
  for select to authenticated using (true);

drop policy if exists "read requests" on public.analysis_requests;
create policy "read requests" on public.analysis_requests
  for select to authenticated using (true);

drop policy if exists "operators request analysis" on public.analysis_requests;
create policy "operators request analysis" on public.analysis_requests
  for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.ai_operators where user_id = auth.uid()));

drop policy if exists "read refresh requests" on public.news_refresh_requests;
create policy "read refresh requests" on public.news_refresh_requests
  for select to authenticated using (true);

drop policy if exists "request news refresh" on public.news_refresh_requests;
create policy "request news refresh" on public.news_refresh_requests
  for insert to authenticated with check (user_id = auth.uid());

-- Tin tức: user đăng nhập chỉ được đọc; chỉ service_role (GitHub Action) được ghi.
drop policy if exists "read news" on public.news_items;
create policy "read news" on public.news_items
  for select to authenticated using (true);

-- =============================================================
-- STORAGE — ảnh chart của lệnh, lưu theo thư mục <user_id>/...
-- =============================================================
insert into storage.buckets (id, name, public)
values ('trade-screenshots', 'trade-screenshots', false)
on conflict (id) do nothing;

drop policy if exists "own screenshots" on storage.objects;
create policy "own screenshots" on storage.objects
  for all to authenticated
  using (bucket_id = 'trade-screenshots' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'trade-screenshots' and (storage.foldername(name))[1] = auth.uid()::text);

-- =============================================================
-- REALTIME — đồng bộ dữ liệu giữa nhiều thiết bị (vẫn tuân theo RLS)
-- =============================================================
do $$
declare t text;
begin
  foreach t in array array['trades', 'trading_accounts', 'account_transactions', 'trading_rules', 'trading_reviews', 'profiles', 'analysis_requests', 'market_analyses', 'news_items', 'news_refresh_requests']
  loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- Làm mới schema cache của API để nhận cột mới ngay (tránh lỗi "Could not find the '...' column in the schema cache").
notify pgrst, 'reload schema';
