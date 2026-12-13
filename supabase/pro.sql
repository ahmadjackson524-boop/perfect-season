-- Perfect Season Sim: Pro on your account (run once, after setup.sql)
alter table public.profiles add column if not exists stripe_customer text;
create index if not exists profiles_stripe_customer on public.profiles (stripe_customer);

-- Everyone can still see usernames and Pro badges, but not Stripe customer ids.
revoke select on public.profiles from anon, authenticated;
grant select (id, username, pro, created_at) on public.profiles to anon, authenticated;
