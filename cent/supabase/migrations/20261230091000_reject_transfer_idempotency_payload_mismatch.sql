-- Reject reuse of a transfer idempotency key with a different payload.
-- Identical retries still return the original transfer without moving balances again.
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
  existing_transfer public.transfers;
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

  select * into existing_transfer
  from public.transfers
  where sender_id = sender and idempotency_key = request_id;
  if found then
    if existing_transfer.recipient_id <> recipient
       or existing_transfer.amount <> rounded_amount
       or existing_transfer.note <> coalesce(transfer_note, '') then
      raise exception 'Idempotency key was already used with a different transfer request' using errcode = '22023';
    end if;
    return existing_transfer;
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
