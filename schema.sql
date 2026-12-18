begin;
create table public.faro_members (
  user_id uuid primary key references auth.users on delete cascade,
  role text not null check(role in ('agent','admin','superadmin'))
);
alter table public.faro_members enable row level security;
revoke all on public.faro_members from anon, authenticated;
grant select on public.faro_members to authenticated;
create policy own_membership on public.faro_members for select to authenticated
using (user_id = auth.uid());

insert into storage.buckets(id,name,public) values ('faro-private','faro-private',false);
create policy read_manual on storage.objects for select to authenticated
using (bucket_id='faro-private' and name='manual.html'
  and exists(select 1 from public.faro_members where user_id=auth.uid()));
commit;
