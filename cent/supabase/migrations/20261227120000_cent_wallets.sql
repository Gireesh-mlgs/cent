create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9_]{3,24}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  currency text not null default 'INR' check (currency in ('INR','USD')),
  balance numeric(18,2) not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.transfers (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id),
  recipient_id uuid not null references auth.users(id),
  amount numeric(18,2) not null check (amount > 0),
  currency text not null check (currency in ('INR','USD')),
  note text not null default '' check (char_length(note) <= 140),
  idempotency_key uuid not null,
  created_at timestamptz not null default now(),
  constraint transfers_not_self check (sender_id <> recipient_id),
  constraint transfers_sender_idempotency_unique unique (sender_id, idempotency_key)
);

create index if not exists transfers_sender_created_idx on public.transfers(sender_id, created_at desc);
create index if not exists transfers_recipient_created_idx on public.transfers(recipient_id, created_at desc);

create or replace function public.create_cent_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_handle text;
begin
  requested_handle := lower(coalesce(new.raw_user_meta_data ->> 'handle', split_part(new.email, '@', 1)));
  requested_handle := regexp_replace(requested_handle, '[^a-z0-9_]', '', 'g');
  if char_length(requested_handle) < 3 then
    requested_handle := 'user_' || substr(replace(new.id::text, '-', ''), 1, 12);
  end if;
  requested_handle := substr(requested_handle, 1, 24);

  insert into public.profiles(id, handle)
  values (new.id, requested_handle)
  on conflict (handle) do nothing;

  if not found then
    insert into public.profiles(id, handle)
    values (new.id, 'user_' || substr(replace(new.id::text, '-', ''), 1, 12))
    on conflict (id) do nothing;
  end if;

  insert into public.wallets(user_id, currency, balance)
  values (new.id, 'INR', 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke all on function public.create_cent_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created_cent on auth.users;
create trigger on_auth_user_created_cent
  after insert on auth.users
  for each row execute function public.create_cent_user();

alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.transfers enable row level security;

drop policy if exists "Authenticated users can view handles" on public.profiles;
create policy "Authenticated users can view handles"
  on public.profiles for select to authenticated using (true);

drop policy if exists "Users can view their own wallet" on public.wallets;
create policy "Users can view their own wallet"
  on public.wallets for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users can view transfers involving them" on public.transfers;
create policy "Users can view transfers involving them"
  on public.transfers for select to authenticated
  using ((select auth.uid()) = sender_id or (select auth.uid()) = recipient_id);

revoke all on public.profiles from anon, authenticated;
grant select (id, handle) on public.profiles to authenticated;
revoke all on public.wallets from anon, authenticated;
grant select (user_id, currency, balance, updated_at) on public.wallets to authenticated;
revoke all on public.transfers from anon, authenticated;
grant select (id, sender_id, recipient_id, amount, currency, note, created_at) on public.transfers to authenticated;

create or replace function public.send_demo_transfer(
  recipient_handle text,
  transfer_amount numeric,
  transfer_note text,
  request_id uuid
)
returns public.transfers
language plpgsql
security definer
set search_path = ''
as $$
declare
  sender uuid := auth.uid();
  recipient uuid;
  sender_wallet public.wallets;
  recipient_wallet public.wallets;
  new_transfer public.transfers;
  rounded_amount numeric(18,2);
begin
  if sender is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if transfer_amount is null or transfer_amount > 1000000 then
    raise exception 'Enter a valid transfer amount' using errcode = '22023';
  end if;
  rounded_amount := round(transfer_amount, 2);
  if rounded_amount <= 0 then
    raise exception 'Transfer amount must be at least 0.01' using errcode = '22023';
  end if;
  if request_id is null then
    raise exception 'Idempotency key is required' using errcode = '22023';
  end if;
  if char_length(coalesce(transfer_note, '')) > 140 then
    raise exception 'Note is too long' using errcode = '22023';
  end if;

  select id into recipient
  from public.profiles
  where handle = lower(trim(recipient_handle));

  if recipient is null then
    raise exception 'Recipient handle was not found' using errcode = 'P0002';
  end if;
  if recipient = sender then
    raise exception 'You cannot send money to yourself' using errcode = '22023';
  end if;

  perform 1 from public.wallets
  where user_id in (sender, recipient)
  order by user_id
  for update;

  select * into new_transfer
  from public.transfers
  where sender_id = sender and idempotency_key = request_id;
  if found then
    return new_transfer;
  end if;

  select * into sender_wallet from public.wallets where user_id = sender;
  select * into recipient_wallet from public.wallets where user_id = recipient;

  if sender_wallet.user_id is null or recipient_wallet.user_id is null then
    raise exception 'Wallet is unavailable' using errcode = 'P0001';
  end if;
  if sender_wallet.currency <> recipient_wallet.currency then
    raise exception 'Wallet currencies do not match' using errcode = '22023';
  end if;
  if sender_wallet.balance < rounded_amount then
    raise exception 'Insufficient wallet balance' using errcode = '22023';
  end if;

  update public.wallets
  set balance = balance - rounded_amount, updated_at = now()
  where user_id = sender;

  update public.wallets
  set balance = balance + rounded_amount, updated_at = now()
  where user_id = recipient;

  insert into public.transfers(sender_id, recipient_id, amount, currency, note, idempotency_key)
  values (sender, recipient, rounded_amount, sender_wallet.currency, coalesce(transfer_note, ''), request_id)
  returning * into new_transfer;

  return new_transfer;
end;
$$;

revoke all on function public.send_demo_transfer(text, numeric, text, uuid) from public, anon;
grant execute on function public.send_demo_transfer(text, numeric, text, uuid) to authenticated;
