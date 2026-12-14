-- Front-door test for the menopause companion ("Hearth", a working name).
--
-- Run this in the Supabase SQL editor. It is additive and safe to run twice.
--
-- The landing page (public/companion/index.html) never touches these tables.
-- It posts to /api/companion, which writes here with the service role key.
-- Row-level security is on and there are deliberately NO policies, so the
-- anon key cannot read a single email address.

create table if not exists public.companion_waitlist (
  email text primary key,
  ref uuid not null,
  place text,
  visit uuid,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  variant text,
  referrer text,
  created_at timestamptz not null default now()
);

create table if not exists public.companion_events (
  id bigint generated always as identity primary key,
  event text not null check (event in ('view', 'signup')),
  visit uuid,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  variant text,
  referrer text,
  created_at timestamptz not null default now()
);

create table if not exists public.companion_answers (
  id bigint generated always as identity primary key,
  ref uuid,
  help text[] not null default '{}',
  price text,
  variant text,
  created_at timestamptz not null default now()
);

alter table public.companion_waitlist enable row level security;
alter table public.companion_events enable row level security;
alter table public.companion_answers enable row level security;

create index if not exists idx_companion_events_created on public.companion_events (created_at desc);

-- ---------------------------------------------------------------------------
-- Reading the results. Paste any of these into the SQL editor.
-- ---------------------------------------------------------------------------

-- Conversion by ad source and page variant: unique visits, sign-ups, rate.
--
-- select coalesce(utm_source, '(direct)') as source,
--        coalesce(utm_campaign, '') as campaign,
--        variant,
--        count(distinct visit) filter (where event = 'view') as visits,
--        count(*) filter (where event = 'signup') as signups,
--        round(100.0 * count(*) filter (where event = 'signup')
--              / nullif(count(distinct visit) filter (where event = 'view'), 0), 1) as signup_rate_pct
-- from public.companion_events
-- group by 1, 2, 3
-- order by visits desc;

-- Which features people want most.
--
-- select unnest(help) as feature, count(*) from public.companion_answers
-- group by 1 order by 2 desc;

-- What people say they would pay each month.
--
-- select coalesce(price, '(skipped)') as price, count(*) from public.companion_answers
-- group by 1 order by 2 desc;
