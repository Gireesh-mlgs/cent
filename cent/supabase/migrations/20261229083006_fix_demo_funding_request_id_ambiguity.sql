create or replace function public.add_demo_funds(
  credit_amount numeric,
  request_id uuid
)
returns public.wallets
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  current_wallet public.wallets;
  existing_credit public.wallet_demo_credits;
  rounded_amount numeric(18,2);
  daily_total numeric(18,2);
begin
  if actor is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if $2 is null then
    raise exception 'Idempotency key is required' using errcode = '22023';
  end if;
  if $1 is null or $1 <= 0 or $1 > 10000 then
    raise exception 'Demo credit must be greater than zero and no more than 10000' using errcode = '22023';
  end if;

  rounded_amount := round($1, 2);
  if rounded_amount <= 0 or $1 <> rounded_amount then
    raise exception 'Demo credit must use at most two decimal places' using errcode = '22023';
  end if;

  -- Serialize funding requests for this wallet before checking replay and daily limits.
  select * into current_wallet
  from public.wallets
  where user_id = actor
  for update;

  if not found then
    raise exception 'Wallet is unavailable' using errcode = 'P0001';
  end if;

  select credits.* into existing_credit
  from public.wallet_demo_credits as credits
  where credits.user_id = actor and credits.request_id = $2;

  if found then
    if existing_credit.amount <> rounded_amount then
      raise exception 'Idempotency key was already used with a different amount' using errcode = '22023';
    end if;
    return current_wallet;
  end if;

  select coalesce(sum(credits.amount), 0) into daily_total
  from public.wallet_demo_credits as credits
  where credits.user_id = actor
    and credits.created_at >= date_trunc('day', now());

  if daily_total + rounded_amount > 50000 then
    raise exception 'Daily demo funding limit of 50000 reached' using errcode = '22023';
  end if;

  update public.wallets
  set balance = balance + rounded_amount,
      updated_at = now()
  where user_id = actor
  returning * into current_wallet;

  insert into public.wallet_demo_credits(user_id, amount, currency, request_id)
  values (actor, rounded_amount, current_wallet.currency, $2);

  return current_wallet;
end;
$$;

revoke all on function public.add_demo_funds(numeric, uuid) from public, anon;
grant execute on function public.add_demo_funds(numeric, uuid) to authenticated;
