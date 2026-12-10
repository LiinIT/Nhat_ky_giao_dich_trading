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

-- 1R = ? tiền của tài khoản; null = dùng giá trị mặc định trong hồ sơ (settings.riskLimits.amountPerR)
alter table public.trading_accounts add column if not exists amount_per_r numeric(18, 2) check (amount_per_r is null or amount_per_r > 0);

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

-- Đồng bộ R = PnL / 1R cho mọi lệnh có PnL của user hiện tại.
-- 1R lấy theo tài khoản (trading_accounts.amount_per_r), không có thì lấy mặc định trong hồ sơ.
create or replace function public.sync_trades_r()
returns integer language sql security invoker set search_path = public as $$
  with targets as (
    select t.id, round(t.pnl / coalesce(a.amount_per_r, (p.settings #>> '{riskLimits,amountPerR}')::numeric), 2) as r
    from public.trades t
    join public.profiles p on p.id = t.user_id
    left join public.trading_accounts a on a.id = t.account_id
    where t.user_id = auth.uid()
      and t.pnl is not null
      and coalesce(a.amount_per_r, (p.settings #>> '{riskLimits,amountPerR}')::numeric) > 0
  ), updated as (
    update public.trades t set rr_achieved = targets.r
    from targets
    where t.id = targets.id and t.rr_achieved is distinct from targets.r
    returning 1
  )
  select count(*)::int from updated
$$;
revoke execute on function public.sync_trades_r() from anon;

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

-- =============================================================
-- BẠN BÈ: @username, tìm kiếm, kết bạn, chia sẻ thống kê/lệnh (chỉ đọc, không có số tiền), xếp hạng
-- =============================================================
alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists is_discoverable boolean not null default true;
alter table public.profiles add column if not exists share_with_friends boolean not null default true;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_username_format') then
    alter table public.profiles add constraint profiles_username_format check (username is null or username ~ '^[a-z0-9_.]{3,20}$');
  end if;
end $$;
create unique index if not exists profiles_username_unique on public.profiles (username) where username is not null;

create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users (id) on delete cascade,
  addressee_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'blocked')),
  blocked_by uuid references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (requester_id <> addressee_id)
);
create unique index if not exists friendships_pair_unique
  on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));

create or replace function public.friendship_between(a uuid, b uuid)
returns public.friendships language sql stable security definer set search_path = public as $$
  select * from public.friendships
  where least(requester_id, addressee_id) = least(a, b) and greatest(requester_id, addressee_id) = greatest(a, b)
  limit 1
$$;

create or replace function public.are_friends(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((public.friendship_between(a, b)).status = 'accepted', false)
$$;

create or replace function public.search_people(p_query text)
returns table (user_id uuid, username text, display_name text, relation text)
language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  query text := lower(trim(coalesce(p_query, '')));
begin
  if me is null then raise exception 'Cần đăng nhập'; end if;
  if char_length(ltrim(query, '@')) < 2 then return; end if;
  return query
    select p.id, p.username, p.display_name,
      case
        when f.id is null then 'none'
        when f.status = 'accepted' then 'friend'
        when f.status = 'pending' and f.requester_id = me then 'outgoing'
        when f.status = 'pending' then 'incoming'
        else 'blocked'
      end
    from public.profiles p
    left join lateral (select * from public.friendship_between(me, p.id)) f on true
    where p.id <> me
      and p.is_discoverable
      and (f.id is null or f.status <> 'blocked')
      and (p.username like ltrim(query, '@') || '%' or lower(coalesce(p.display_name, '')) like '%' || query || '%')
    order by (p.username = ltrim(query, '@')) desc, p.username nulls last
    limit 20;
end;
$$;

create or replace function public.send_friend_request(p_target uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  existing public.friendships := public.friendship_between(me, p_target);
  recent int;
begin
  if me is null or p_target is null or me = p_target then raise exception 'Yêu cầu không hợp lệ'; end if;
  if existing.id is not null then
    if existing.status = 'blocked' then raise exception 'Không thể gửi lời mời'; end if;
    if existing.status = 'accepted' then raise exception 'Hai bạn đã là bạn bè'; end if;
    if existing.addressee_id = me then
      update public.friendships set status = 'accepted', responded_at = now() where id = existing.id;
      return;
    end if;
    raise exception 'Đã gửi lời mời trước đó';
  end if;
  select count(*) into recent from public.friendships where requester_id = me and created_at > now() - interval '1 hour';
  if recent >= 30 then raise exception 'Gửi quá nhiều lời mời, thử lại sau'; end if;
  insert into public.friendships (requester_id, addressee_id) values (me, p_target);
end;
$$;

create or replace function public.respond_friend_request(p_friendship uuid, p_accept boolean)
returns void language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if p_accept then
    update public.friendships set status = 'accepted', responded_at = now()
      where id = p_friendship and addressee_id = me and status = 'pending';
  else
    delete from public.friendships where id = p_friendship and addressee_id = me and status = 'pending';
  end if;
  if not found then raise exception 'Lời mời không tồn tại'; end if;
end;
$$;

create or replace function public.remove_friendship(p_other uuid)
returns void language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  delete from public.friendships f
    where least(f.requester_id, f.addressee_id) = least(me, p_other)
      and greatest(f.requester_id, f.addressee_id) = greatest(me, p_other)
      and (f.status <> 'blocked' or f.blocked_by = me);
end;
$$;

create or replace function public.block_person(p_other uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  existing public.friendships := public.friendship_between(me, p_other);
begin
  if me is null or p_other is null or me = p_other then raise exception 'Yêu cầu không hợp lệ'; end if;
  if existing.id is null then
    insert into public.friendships (requester_id, addressee_id, status, blocked_by, responded_at) values (me, p_other, 'blocked', me, now());
  else
    update public.friendships set status = 'blocked', blocked_by = me, responded_at = now() where id = existing.id;
  end if;
end;
$$;

create or replace function public.my_friendships()
returns table (friendship_id uuid, other_id uuid, username text, display_name text, status text, direction text, share_with_friends boolean, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select f.id,
    case when f.requester_id = auth.uid() then f.addressee_id else f.requester_id end,
    p.username, p.display_name, f.status,
    case when f.requester_id = auth.uid() then 'outgoing' else 'incoming' end,
    p.share_with_friends, f.created_at
  from public.friendships f
  join public.profiles p on p.id = case when f.requester_id = auth.uid() then f.addressee_id else f.requester_id end
  where auth.uid() in (f.requester_id, f.addressee_id)
    and (f.status <> 'blocked' or f.blocked_by = auth.uid())
  order by f.created_at desc
$$;

-- Lệnh chia sẻ cho bạn bè: KHÔNG gồm PnL, tài khoản, ticket (có ảnh chart, ghi chú)
drop function if exists public.shared_trades(uuid[], timestamptz, int);
create function public.shared_trades(p_owners uuid[], p_from timestamptz, p_limit int default 500)
returns table (
  id uuid, user_id uuid, asset text, traded_at timestamptz, closed_at timestamptz, side text, timeframe text, result text,
  entry numeric, stop_loss numeric, take_profit numeric, exit_price numeric, exit_type text,
  trend_small_tf text, trend_small text, trend_large_tf text, trend_large text, volatility_pattern text, psychology text,
  is_standard_setup boolean, entry_factors text[], hit_2r boolean, hit_3r boolean, moved_entry_at_1_5r boolean,
  risk_reward numeric, rr_achieved numeric, rules_followed text[], rules_total smallint, is_news_trade boolean, needs_review boolean,
  screenshot_path text, note text
)
language sql stable security definer set search_path = public as $$
  select t.id, t.user_id, t.asset, t.traded_at, t.closed_at, t.side, t.timeframe, t.result,
    t.entry, t.stop_loss, t.take_profit, t.exit_price, t.exit_type,
    t.trend_small_tf, t.trend_small, t.trend_large_tf, t.trend_large, t.volatility_pattern, t.psychology,
    t.is_standard_setup, t.entry_factors, t.hit_2r, t.hit_3r, t.moved_entry_at_1_5r,
    t.risk_reward, t.rr_achieved, t.rules_followed, t.rules_total, t.is_news_trade, t.needs_review,
    t.screenshot_path, t.note
  from public.trades t
  join public.profiles p on p.id = t.user_id
  where t.user_id = any (p_owners)
    and (t.user_id = auth.uid() or (p.share_with_friends and public.are_friends(auth.uid(), t.user_id)))
    and (p_from is null or t.traded_at >= p_from)
  order by t.traded_at desc
  limit least(coalesce(p_limit, 500), 2000)
$$;

revoke execute on function public.search_people(text) from anon;
revoke execute on function public.send_friend_request(uuid) from anon;
revoke execute on function public.respond_friend_request(uuid, boolean) from anon;
revoke execute on function public.remove_friendship(uuid) from anon;
revoke execute on function public.block_person(uuid) from anon;
revoke execute on function public.my_friendships() from anon;
revoke execute on function public.shared_trades(uuid[], timestamptz, int) from anon;

drop policy if exists "friend screenshots" on storage.objects;
create policy "friend screenshots" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'trade-screenshots'
    and exists (
      select 1 from public.profiles p
      where p.id::text = (storage.foldername(name))[1]
        and p.share_with_friends
        and public.are_friends(auth.uid(), p.id)
    )
  );

alter table public.friendships enable row level security;
drop policy if exists "own friendships" on public.friendships;
create policy "own friendships" on public.friendships for select to authenticated
  using (auth.uid() in (requester_id, addressee_id));

do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'friendships') then
    alter publication supabase_realtime add table public.friendships;
  end if;
end $$;

-- =============================================================
-- BẢO MẬT: ban IP / tài khoản, giới hạn ghi, tự ban, admin, lịch sử
-- Tắt khẩn cấp:  alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config';
-- =============================================================
create table if not exists public.app_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.bans (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('ip', 'user')),
  ip text,
  user_id uuid references auth.users (id) on delete set null,
  user_email text,
  reason text not null check (char_length(reason) between 3 and 500),
  source text not null default 'manual' check (source in ('manual', 'auto')),
  expires_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_by uuid references auth.users (id) on delete set null,
  revoke_reason text,
  check ((target_type = 'ip' and ip is not null) or (target_type = 'user' and user_id is not null))
);
create index if not exists bans_ip_active_idx on public.bans (ip) where revoked_at is null;
create index if not exists bans_user_active_idx on public.bans (user_id) where revoked_at is null;
create index if not exists bans_created_idx on public.bans (created_at desc);

create table if not exists public.security_events (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('rate_limit', 'failed_login', 'auto_ban', 'blocked_request')),
  ip text,
  user_id uuid,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists security_events_created_idx on public.security_events (created_at desc);
create index if not exists security_events_ip_kind_idx on public.security_events (ip, kind, created_at desc);

-- Giới hạn kích thước dữ liệu (chỉ kiểm tra dòng mới/sửa — NOT VALID)
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'trades_note_length') then
    alter table public.trades add constraint trades_note_length check (char_length(coalesce(note, '')) <= 5000) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'rules_content_length') then
    alter table public.trading_rules add constraint rules_content_length check (char_length(content) <= 500) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'reviews_text_length') then
    alter table public.trading_reviews add constraint reviews_text_length
      check (char_length(coalesce(went_well, '')) <= 5000 and char_length(coalesce(to_improve, '')) <= 5000) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'news_reviews_note_length') then
    alter table public.news_reviews add constraint news_reviews_note_length check (char_length(coalesce(note, '')) <= 2000) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_settings_size') then
    alter table public.profiles add constraint profiles_settings_size check (pg_column_size(settings) <= 51200) not valid;
  end if;
end $$;

create or replace function public.request_ip()
returns text language sql stable as $$
  select nullif(trim(split_part(coalesce(
    current_setting('request.headers', true)::json ->> 'x-forwarded-for',
    current_setting('request.headers', true)::json ->> 'cf-connecting-ip',
    current_setting('request.headers', true)::json ->> 'x-real-ip',
    ''), ',', 1)), '')
$$;

create or replace function public.is_admin(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select uid is not null and exists (select 1 from public.app_admins where user_id = uid)
$$;

create or replace function public.active_ban_for(p_ip text, p_user uuid)
returns public.bans language sql stable security definer set search_path = public as $$
  select * from public.bans
  where revoked_at is null
    and (expires_at is null or expires_at > now())
    and ((target_type = 'ip' and p_ip is not null and ip = p_ip) or (target_type = 'user' and p_user is not null and user_id = p_user))
  order by expires_at nulls first
  limit 1
$$;

-- Chạy trước MỌI yêu cầu tới API dữ liệu (PostgREST pre-request)
create or replace function public.check_request()
returns void language plpgsql stable security definer set search_path = public as $$
declare
  ban public.bans;
  uid uuid := auth.uid();
begin
  if coalesce(current_setting('request.jwt.claims', true)::json ->> 'role', '') = 'service_role' then return; end if;
  if current_setting('request.path', true) in ('/rpc/check_access', '/rpc/report_failed_login') then return; end if;
  if public.is_admin(uid) then return; end if;
  ban := public.active_ban_for(public.request_ip(), uid);
  if ban.id is not null then
    raise sqlstate 'PT403' using message = 'Truy cập bị chặn: ' || ban.reason,
      detail = coalesce('Hết hạn: ' || to_char(ban.expires_at at time zone 'Asia/Ho_Chi_Minh', 'HH24:MI DD/MM/YYYY'), 'Vĩnh viễn');
  end if;
end;
$$;
grant execute on function public.check_request() to anon, authenticated;

create or replace function public.auto_ban_ip(p_ip text, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare
  previous int;
  duration interval;
begin
  if p_ip is null or (public.active_ban_for(p_ip, null)).id is not null then return; end if;
  select count(*) into previous from public.bans
    where target_type = 'ip' and ip = p_ip and source = 'auto' and created_at > now() - interval '30 days';
  duration := case when previous = 0 then interval '1 hour' when previous = 1 then interval '24 hours' else interval '7 days' end;
  insert into public.bans (target_type, ip, reason, source, expires_at)
    values ('ip', p_ip, p_reason || ' (lần ' || (previous + 1)::text || ')', 'auto', now() + duration);
  insert into public.security_events (kind, ip, detail) values ('auto_ban', p_ip, jsonb_build_object('reason', p_reason, 'duration', duration::text));
end;
$$;

-- Giới hạn ghi theo tài khoản/IP: vượt mức thì BỎ QUA dòng (để vẫn ghi được log), tái phạm thì tự ban IP
create or replace function public.enforce_write_limits()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  per_minute int := case tg_table_name when 'trades' then 300 when 'vent_posts' then 3 else 60 end;
  per_day int := case tg_table_name when 'trades' then 5000 when 'vent_posts' then 30 else 1000 end;
  recent_minute int;
  recent_day int;
  ip text := public.request_ip();
  violations int;
begin
  if new.user_id is null or public.is_admin(new.user_id) then return new; end if;
  execute format('select count(*) filter (where created_at > now() - interval ''1 minute''), count(*) from %I.%I where user_id = $1 and created_at > now() - interval ''1 day''', tg_table_schema, tg_table_name)
    into recent_minute, recent_day using new.user_id;
  if recent_minute < per_minute and recent_day < per_day then return new; end if;
  insert into public.security_events (kind, ip, user_id, detail)
    values ('rate_limit', ip, new.user_id, jsonb_build_object('table', tg_table_name, 'per_minute', recent_minute, 'per_day', recent_day));
  select count(*) into violations from public.security_events e
    where e.kind = 'rate_limit' and e.ip is not distinct from public.request_ip() and e.created_at > now() - interval '10 minutes';
  if violations >= 5 then perform public.auto_ban_ip(ip, 'Vượt giới hạn ghi dữ liệu nhiều lần'); end if;
  return null;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['trades', 'trading_accounts', 'account_transactions', 'trading_rules', 'trading_reviews', 'news_reviews']
  loop
    execute format('drop trigger if exists enforce_write_limits on public.%I', t);
    execute format('create trigger enforce_write_limits before insert on public.%I for each row execute function public.enforce_write_limits()', t);
  end loop;
end $$;

-- Trang đăng nhập báo đăng nhập sai; 10 lần / 15 phút từ một IP => tự ban IP
create or replace function public.report_failed_login(p_email text)
returns void language plpgsql security definer set search_path = public as $$
declare
  ip text := public.request_ip();
  failures int;
begin
  insert into public.security_events (kind, ip, detail)
    values ('failed_login', ip, jsonb_build_object('email', left(lower(coalesce(p_email, '')), 120)));
  select count(*) into failures from public.security_events e
    where e.kind = 'failed_login' and e.ip is not distinct from public.request_ip() and e.created_at > now() - interval '15 minutes';
  if failures >= 10 then perform public.auto_ban_ip(ip, 'Đăng nhập sai quá nhiều lần'); end if;
end;
$$;
grant execute on function public.report_failed_login(text) to anon, authenticated;

create or replace function public.check_access()
returns json language plpgsql stable security definer set search_path = public as $$
declare
  ban public.bans := public.active_ban_for(public.request_ip(), auth.uid());
begin
  return json_build_object(
    'banned', ban.id is not null and not public.is_admin(auth.uid()),
    'target_type', ban.target_type,
    'reason', ban.reason,
    'expires_at', ban.expires_at,
    'is_admin', public.is_admin(auth.uid())
  );
end;
$$;
grant execute on function public.check_access() to anon, authenticated;

-- ===== Admin RPC =====
create or replace function public.admin_ban(p_target_type text, p_ip text, p_email text, p_reason text, p_hours int)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  admin_id uuid := auth.uid();
  target_user uuid;
  expires timestamptz := case when p_hours is null then null else now() + make_interval(hours => p_hours) end;
  new_id uuid;
begin
  if not public.is_admin(admin_id) then raise exception 'Chỉ admin mới được ban'; end if;
  if char_length(coalesce(trim(p_reason), '')) < 3 then raise exception 'Cần nhập lý do (≥ 3 ký tự)'; end if;
  if p_target_type = 'user' then
    select id into target_user from auth.users where lower(email) = lower(trim(p_email));
    if target_user is null then raise exception 'Không tìm thấy tài khoản %', p_email; end if;
    if target_user = admin_id or public.is_admin(target_user) then raise exception 'Không thể ban admin'; end if;
    insert into public.bans (target_type, user_id, user_email, reason, expires_at, created_by)
      values ('user', target_user, lower(trim(p_email)), trim(p_reason), expires, admin_id) returning id into new_id;
    update auth.users set banned_until = coalesce(expires, 'infinity'::timestamptz) where id = target_user;
  elsif p_target_type = 'ip' then
    if coalesce(trim(p_ip), '') = '' then raise exception 'Cần nhập IP'; end if;
    insert into public.bans (target_type, ip, reason, expires_at, created_by)
      values ('ip', trim(p_ip), trim(p_reason), expires, admin_id) returning id into new_id;
  else
    raise exception 'Loại ban không hợp lệ';
  end if;
  return new_id;
end;
$$;

create or replace function public.admin_unban(p_ban_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare
  admin_id uuid := auth.uid();
  target public.bans;
begin
  if not public.is_admin(admin_id) then raise exception 'Chỉ admin mới được gỡ ban'; end if;
  if char_length(coalesce(trim(p_reason), '')) < 3 then raise exception 'Cần nhập lý do gỡ ban (≥ 3 ký tự)'; end if;
  update public.bans set revoked_at = now(), revoked_by = admin_id, revoke_reason = trim(p_reason)
    where id = p_ban_id and revoked_at is null returning * into target;
  if target.id is null then raise exception 'Ban không tồn tại hoặc đã được gỡ'; end if;
  if target.target_type = 'user' and (public.active_ban_for(null, target.user_id)).id is null then
    update auth.users set banned_until = null where id = target.user_id;
  end if;
end;
$$;

create or replace function public.admin_search_users(p_query text)
returns table (id uuid, email text, created_at timestamptz, last_sign_in_at timestamptz, banned_until timestamptz, is_admin boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin(auth.uid()) then raise exception 'Chỉ admin'; end if;
  return query
    select u.id, u.email::text, u.created_at, u.last_sign_in_at, u.banned_until, public.is_admin(u.id)
    from auth.users u
    where p_query is null or u.email ilike '%' || p_query || '%'
    order by u.created_at desc
    limit 50;
end;
$$;

revoke execute on function public.admin_ban(text, text, text, text, int) from anon;
revoke execute on function public.admin_unban(uuid, text) from anon;
revoke execute on function public.admin_search_users(text) from anon;
revoke execute on function public.auto_ban_ip(text, text) from anon, authenticated;

alter table public.app_admins enable row level security;
alter table public.bans enable row level security;
alter table public.security_events enable row level security;

drop policy if exists "own admin row" on public.app_admins;
create policy "own admin row" on public.app_admins for select to authenticated using (user_id = auth.uid());
drop policy if exists "admins read bans" on public.bans;
create policy "admins read bans" on public.bans for select to authenticated using (public.is_admin(auth.uid()));
drop policy if exists "admins read security events" on public.security_events;
create policy "admins read security events" on public.security_events for select to authenticated using (public.is_admin(auth.uid()));

-- =============================================================
-- NHẬT KÝ ĐĂNG NHẬP (admin xem ai đăng nhập, lúc nào, từ đâu)
-- Mỗi phiên mới trong auth.sessions (đăng nhập email, OAuth, magic link) được ghi lại.
-- "Đang đăng nhập" = phiên còn hạn và hoạt động trong 70 phút gần nhất (token tự làm mới mỗi giờ khi còn mở app).
-- =============================================================
create table if not exists public.sign_in_logs (
  id bigint generated always as identity primary key,
  session_id uuid unique,
  user_id uuid not null references auth.users (id) on delete cascade,
  email text,
  ip text,
  user_agent text,
  created_at timestamptz not null default now()
);
create index if not exists sign_in_logs_created_idx on public.sign_in_logs (created_at desc);
alter table public.sign_in_logs enable row level security;
drop policy if exists "admins read sign in logs" on public.sign_in_logs;
create policy "admins read sign in logs" on public.sign_in_logs for select to authenticated using (public.is_admin(auth.uid()));

create or replace function public.log_sign_in()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.sign_in_logs (session_id, user_id, email, ip, user_agent, created_at)
    select new.id, new.user_id, u.email::text, host(new.ip), left(new.user_agent, 300), coalesce(new.created_at, now())
    from auth.users u where u.id = new.user_id
    on conflict (session_id) do nothing;
  delete from public.sign_in_logs where created_at < now() - interval '90 days';
  return new;
exception when others then
  return new; -- không bao giờ chặn đăng nhập vì lỗi ghi log
end;
$$;
revoke execute on function public.log_sign_in() from public, anon, authenticated;

drop trigger if exists log_sign_in on auth.sessions;
create trigger log_sign_in after insert on auth.sessions for each row execute function public.log_sign_in();

-- Ghi bù các phiên đang có trước khi bật trigger
insert into public.sign_in_logs (session_id, user_id, email, ip, user_agent, created_at)
  select s.id, s.user_id, u.email::text, host(s.ip), left(s.user_agent, 300), s.created_at
  from auth.sessions s join auth.users u on u.id = s.user_id
  on conflict (session_id) do nothing;

create or replace function public.admin_active_sessions()
returns table (session_id uuid, user_id uuid, email text, ip text, user_agent text, signed_in_at timestamptz, last_active_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin(auth.uid()) then raise exception 'Chỉ admin'; end if;
  return query
    select s.id, s.user_id, u.email::text, host(s.ip), s.user_agent, s.created_at, greatest(s.created_at, s.updated_at)
    from auth.sessions s join auth.users u on u.id = s.user_id
    where (s.not_after is null or s.not_after > now())
      and greatest(s.created_at, s.updated_at) > now() - interval '70 minutes'
    order by greatest(s.created_at, s.updated_at) desc;
end;
$$;
revoke execute on function public.admin_active_sessions() from anon;

-- =============================================================
-- GÓC TRẢI LÒNG: bảng tâm sự chung cho mọi người dùng
-- Bài ẩn danh: người khác không thấy tác giả; admin thấy để xử lý vi phạm.
-- Bảng chỉ cho đọc bài của chính mình; bảng tin chung đi qua vent_feed().
-- =============================================================
create table if not exists public.vent_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  content text not null check (char_length(btrim(content)) between 1 and 3000),
  mood smallint not null check (mood between 1 and 5),
  emotions text[] not null default '{}' check (cardinality(emotions) <= 6 and pg_column_size(emotions) <= 1000),
  is_anonymous boolean not null default true,
  trade_id uuid references public.trades (id) on delete set null,
  trade_date date,
  created_at timestamptz not null default now()
);
create index if not exists vent_posts_created_idx on public.vent_posts (created_at desc);
create index if not exists vent_posts_user_idx on public.vent_posts (user_id, created_at desc);

alter table public.vent_posts enable row level security;
drop policy if exists "own vent posts read" on public.vent_posts;
create policy "own vent posts read" on public.vent_posts for select to authenticated using (user_id = auth.uid());
drop policy if exists "own vent posts insert" on public.vent_posts;
create policy "own vent posts insert" on public.vent_posts for insert to authenticated
  with check (
    user_id = auth.uid()
    and (trade_id is null or exists (select 1 from public.trades t where t.id = trade_id and t.user_id = auth.uid()))
  );

drop trigger if exists enforce_write_limits on public.vent_posts;
create trigger enforce_write_limits before insert on public.vent_posts for each row execute function public.enforce_write_limits();

create or replace function public.vent_feed(p_before timestamptz default null, p_emotion text default null, p_limit int default 30)
returns table (
  id uuid, content text, mood smallint, emotions text[], is_anonymous boolean, author_name text, is_mine boolean,
  trade_asset text, trade_side text, trade_result text, trade_rr numeric, trade_date date, created_at timestamptz
)
language sql stable security definer set search_path = public as $$
  select v.id, v.content, v.mood, v.emotions, v.is_anonymous,
    case when not v.is_anonymous or v.user_id = auth.uid() or public.is_admin(auth.uid())
      then coalesce(p.display_name, p.username, 'Trader') end,
    v.user_id = auth.uid(),
    t.asset, t.side, t.result, t.rr_achieved, coalesce(v.trade_date, t.traded_at::date), v.created_at
  from public.vent_posts v
  left join public.profiles p on p.id = v.user_id
  left join public.trades t on t.id = v.trade_id
  where auth.uid() is not null
    and (p_before is null or v.created_at < p_before)
    and (p_emotion is null or p_emotion = any (v.emotions))
  order by v.created_at desc
  limit least(greatest(coalesce(p_limit, 30), 1), 50)
$$;

create or replace function public.delete_vent_post(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Cần đăng nhập'; end if;
  delete from public.vent_posts where id = p_id and (user_id = auth.uid() or public.is_admin(auth.uid()));
  if not found then raise exception 'Không thể xoá bài này'; end if;
end;
$$;

revoke execute on function public.vent_feed(timestamptz, text, int) from anon;
revoke execute on function public.delete_vent_post(uuid) from anon;

-- Blacklist Góc trải lòng: chặn IB, kêu gọi, spam, chửi bới. Admin thêm/xoá từ khoá ở trang Quản trị.
-- match_accents = true: so khớp giữ dấu (tránh nhầm "cặc" với "các"); false: so khớp không dấu.
create table if not exists public.vent_blocked_terms (
  id uuid primary key default gen_random_uuid(),
  term text not null check (char_length(btrim(term)) between 2 and 60),
  category text not null check (category in ('ib', 'solicit', 'spam', 'toxic')),
  match_accents boolean not null default false,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index if not exists vent_blocked_terms_unique on public.vent_blocked_terms (lower(term), match_accents);

alter table public.vent_blocked_terms enable row level security;
drop policy if exists "admins manage vent blocked terms" on public.vent_blocked_terms;
create policy "admins manage vent blocked terms" on public.vent_blocked_terms for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

insert into public.vent_blocked_terms (term, category, match_accents) values
  ('ib', 'ib', false),
  ('mã ib', 'ib', false),
  ('mã giới thiệu', 'ib', false),
  ('link giới thiệu', 'ib', false),
  ('mã mời', 'ib', false),
  ('ref', 'ib', false),
  ('referral', 'ib', false),
  ('rebate', 'ib', false),
  ('hoàn phí', 'ib', false),
  ('hoàn phí giao dịch', 'ib', false),
  ('hoa hồng sàn', 'ib', false),
  ('đăng ký qua link', 'ib', false),
  ('mở tài khoản qua link', 'ib', false),
  ('partner code', 'ib', false),
  ('inbox', 'solicit', false),
  ('ib mình', 'solicit', false),
  ('ib em', 'solicit', false),
  ('nhắn tin cho mình', 'solicit', false),
  ('liên hệ mình', 'solicit', false),
  ('kết bạn zalo', 'solicit', false),
  ('zalo', 'solicit', false),
  ('telegram', 'solicit', false),
  ('tele', 'solicit', false),
  ('nhóm vip', 'solicit', false),
  ('group vip', 'solicit', false),
  ('room vip', 'solicit', false),
  ('tín hiệu vip', 'solicit', false),
  ('signal vip', 'solicit', false),
  ('copy trade', 'solicit', false),
  ('copytrade', 'solicit', false),
  ('ủy thác', 'solicit', false),
  ('uỷ thác', 'solicit', false),
  ('nhận vốn', 'solicit', false),
  ('quản lý vốn hộ', 'solicit', false),
  ('cam kết lợi nhuận', 'solicit', false),
  ('bao lỗ', 'solicit', false),
  ('kéo lệnh', 'solicit', false),
  ('chia sẻ lợi nhuận', 'solicit', false),
  ('đầu tư cùng mình', 'solicit', false),
  ('kiếm tiền online', 'spam', false),
  ('việc nhẹ lương cao', 'spam', false),
  ('airdrop', 'spam', false),
  ('free usdt', 'spam', false),
  ('nhận thưởng', 'spam', false),
  ('click link', 'spam', false),
  ('bấm link', 'spam', false),
  ('link bio', 'spam', false),
  ('xem link', 'spam', false),
  ('dm', 'toxic', false),
  ('dmm', 'toxic', false),
  ('dcm', 'toxic', false),
  ('dkm', 'toxic', false),
  ('vcl', 'toxic', false),
  ('vkl', 'toxic', false),
  ('clgt', 'toxic', false),
  ('cmm', 'toxic', false),
  ('địt', 'toxic', true),
  ('đụ', 'toxic', true),
  ('lồn', 'toxic', true),
  ('cặc', 'toxic', true),
  ('buồi', 'toxic', true),
  ('đéo', 'toxic', true),
  ('đĩ', 'toxic', true),
  ('óc chó', 'toxic', true),
  ('súc vật', 'toxic', true),
  ('mẹ mày', 'toxic', true),
  ('con mẹ mày', 'toxic', true)
on conflict do nothing;

-- Chuẩn hoá thành chuỗi từ cách nhau 1 dấu cách, có dấu cách 2 đầu, để so khớp nguyên từ/cụm từ.
-- Bỏ thẻ định dạng [b] [i] [red]… trước (khớp RICH_TAGS ở src/utils/richText.ts) để không lách được kiểu za[b][/b]lo.
create or replace function public.vent_tokens(p_text text, p_keep_accents boolean)
returns text language sql immutable as $$
  select ' ' || btrim(regexp_replace(
    case when p_keep_accents then base
      else translate(base, 'àáạảãăằắặẳẵâầấậẩẫèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ', 'aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd') end,
    '[[:space:]!-/:-@\[-`{-~]+', ' ', 'g')) || ' '
  from (select translate(lower(normalize(regexp_replace(coalesce(p_text, ''), '\[/?(b|i|red|yellow|green|purple|pink|gray)\]', '', 'g'), NFC)),
    'AÀÁẠẢÃĂẰẮẶẲẴÂẦẤẬẨẪEÈÉẸẺẼÊỀẾỆỂỄIÌÍỊỈĨOÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠUÙÚỤỦŨƯỪỨỰỬỮYỲÝỴỶỸĐ', 'aàáạảãăằắặẳẵâầấậẩẫeèéẹẻẽêềếệểễiìíịỉĩoòóọỏõôồốộổỗơờớợởỡuùúụủũưừứựửữyỳýỵỷỹđ') as base) s
$$;

create or replace function public.vent_moderate()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  raw text := lower(new.content);
  plain text := public.vent_tokens(new.content, false);
  accented text := public.vent_tokens(new.content, true);
  hit public.vent_blocked_terms;
  reason text;
begin
  if btrim(plain) = '' then
    reason := 'Bài viết đang trống.';
  elsif raw ~ '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}' then
    reason := 'Không để email liên hệ.';
  elsif raw ~ '(https?://|www\.|t\.me/|zalo\.me|bit\.ly)' or raw ~ '[a-z0-9-]+\.(com|net|org|vn|io|me|xyz|top|link|site|online|info|club)\M' then
    reason := 'Không để đường link.';
  elsif regexp_replace(new.content, '[ .\-]', '', 'g') ~ '(^|[^0-9])(\+?84|0)[35789][0-9]{8}([^0-9]|$)' then
    reason := 'Không để số điện thoại.';
  else
    select * into hit from public.vent_blocked_terms t
      where (case when t.match_accents then accented else plain end) like '%' || public.vent_tokens(t.term, t.match_accents) || '%'
      order by t.category limit 1;
    if hit.id is not null then
      reason := case hit.category
        when 'ib' then 'Không giới thiệu sàn, mã IB hay link mở tài khoản.'
        when 'solicit' then 'Không kêu gọi: nhóm tín hiệu, ủy thác, copy trade, kéo sang Zalo/Telegram.'
        when 'spam' then 'Không quảng cáo, rao vặt.'
        else 'Không chửi bới, xúc phạm người khác.'
      end || ' (từ khoá: "' || hit.term || '")';
    elsif exists (
      select 1 from public.vent_posts v
      where v.user_id = new.user_id and v.created_at > now() - interval '1 day' and public.vent_tokens(v.content, false) = plain
    ) then
      reason := 'Bạn vừa đăng nội dung này rồi.';
    end if;
  end if;
  if reason is not null then
    raise exception using errcode = 'check_violation', message = 'Bài chưa đăng được: ' || reason;
  end if;
  return new;
end;
$$;

drop trigger if exists vent_moderate on public.vent_posts;
create trigger vent_moderate before insert on public.vent_posts for each row execute function public.vent_moderate();
revoke execute on function public.vent_moderate() from anon, authenticated;

-- =============================================================
-- LỘ TRÌNH KHOÁ HỌC: học tuần tự; mỗi bài có 2 mốc
--   completed = đã hoàn thành bài; quiz = đã làm đúng quiz ôn bài này (mở bài kế tiếp)
-- Bảng course_progress cũ (chỉ có dấu "đã hiểu") được bỏ → mọi người học lại từ đầu.
-- id riêng làm khoá chính để sự kiện DELETE của realtime không lộ user_id.
-- =============================================================
drop table if exists public.course_progress;

create table if not exists public.course_lessons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  concept_id text not null check (concept_id ~ '^[a-z0-9-]{1,64}$'),
  kind text not null check (kind in ('completed', 'quiz')),
  created_at timestamptz not null default now(),
  unique (user_id, concept_id, kind)
);

alter table public.course_lessons enable row level security;

drop policy if exists "own rows" on public.course_lessons;
create policy "own rows" on public.course_lessons
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop trigger if exists enforce_write_limits on public.course_lessons;
create trigger enforce_write_limits before insert on public.course_lessons
  for each row execute function public.enforce_write_limits();

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'course_lessons'
  ) then
    alter publication supabase_realtime add table public.course_lessons;
  end if;
end $$;

-- Bật kiểm tra trước mỗi yêu cầu
alter role authenticator set pgrst.db_pre_request = 'public.check_request';
notify pgrst, 'reload config';

-- Làm mới schema cache của API để nhận cột mới ngay (tránh lỗi "Could not find the '...' column in the schema cache").
notify pgrst, 'reload schema';
