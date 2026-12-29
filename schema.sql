create table public.leads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null,
  phone text not null,
  email text not null,
  service text not null,
  message text not null,
  whatsapp_sent boolean not null default false
);

alter table public.leads enable row level security;

grant select on public.leads to authenticated;
grant select, insert, update on public.leads to service_role;

-- YOUR-TEST-LOGIN@example.com ko apne portal ke login email se badlo
create policy "portal user can read leads"
on public.leads for select to authenticated
using ((auth.jwt() ->> 'email') = 'YOUR-TEST-LOGIN@example.com');
