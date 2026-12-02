create extension if not exists pgcrypto with schema extensions;

create type public.organization_role as enum ('owner', 'admin', 'accountant', 'viewer');
create type public.document_status as enum ('pending', 'uploaded', 'approved', 'rejected');
create type public.request_status as enum ('draft', 'pending', 'partially_complete', 'completed', 'overdue');
create type public.invitation_status as enum ('pending', 'accepted', 'revoked', 'expired');

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  avatar_url text,
  active_organization_id uuid references public.organizations(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.organization_role not null default 'accountant',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.organization_invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  email text not null check (email = lower(trim(email))),
  role public.organization_role not null check (role in ('admin', 'accountant', 'viewer')),
  token_hash text not null unique,
  status public.invitation_status not null default 'pending',
  invited_by uuid not null references public.profiles(id),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 160),
  email text not null check (length(trim(email)) <= 320),
  company text not null check (length(trim(company)) between 1 and 200),
  phone text not null default '',
  business_type text not null default 'Limited Company',
  industry text,
  tax_id text,
  status text not null default 'Active'
    check (status in ('Active', 'Onboarding', 'Needs Review', 'Pending', 'Review Needed', 'Inactive')),
  assigned_to uuid references public.profiles(id) on delete set null,
  accounting_period text,
  fiscal_year_end text,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, id)
);

create table public.request_templates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 160),
  description text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, id)
);

create table public.template_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  template_id uuid not null,
  document_type text not null check (length(trim(document_type)) between 1 and 160),
  required boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (organization_id, template_id)
    references public.request_templates(organization_id, id) on delete cascade,
  unique (organization_id, id)
);

create table public.document_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  client_id uuid not null,
  title text not null check (length(trim(title)) between 1 and 200),
  due_date date,
  status public.request_status not null default 'pending',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (organization_id, client_id)
    references public.clients(organization_id, id) on delete cascade,
  unique (organization_id, id)
);

create table public.request_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  request_id uuid not null,
  document_type text not null check (length(trim(document_type)) between 1 and 160),
  review_status public.document_status not null default 'pending',
  required boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (organization_id, request_id)
    references public.document_requests(organization_id, id) on delete cascade,
  unique (organization_id, id)
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  request_item_id uuid not null,
  storage_path text not null,
  status public.document_status not null default 'uploaded',
  uploaded_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (organization_id, request_item_id)
    references public.request_items(organization_id, id) on delete cascade,
  unique (organization_id, id)
);

create table public.reminder_sequences (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 160),
  configuration jsonb not null default '{"steps":[]}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, id)
);

create table public.reminder_jobs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  request_id uuid not null,
  scheduled_at timestamptz not null,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'sent', 'paused', 'cancelled', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (organization_id, request_id)
    references public.document_requests(organization_id, id) on delete cascade,
  unique (organization_id, id)
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index organization_members_user_idx on public.organization_members(user_id, organization_id);
create index invitations_email_status_idx on public.organization_invitations(lower(email), status);
create index clients_org_company_idx on public.clients(organization_id, lower(company));
create index clients_org_email_idx on public.clients(organization_id, lower(email));
create index clients_org_assigned_idx on public.clients(organization_id, assigned_to);
create index document_requests_org_client_idx on public.document_requests(organization_id, client_id);
create index document_requests_org_due_date_idx on public.document_requests(organization_id, due_date);
create index request_items_org_request_idx on public.request_items(organization_id, request_id);
create index documents_org_request_item_idx on public.documents(organization_id, request_item_id);
create index reminder_jobs_org_schedule_idx on public.reminder_jobs(organization_id, scheduled_at)
  where status = 'scheduled';
create index audit_logs_org_created_idx on public.audit_logs(organization_id, created_at desc);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create function public.is_org_member(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.organization_id = target_org
      and m.user_id = (select auth.uid())
  );
$$;

create function public.has_org_role(target_org uuid, allowed_roles public.organization_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.organization_id = target_org
      and m.user_id = (select auth.uid())
      and m.role = any(allowed_roles)
  );
$$;

create function public.are_org_colleagues(target_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_members theirs
    join public.organization_members mine
      on mine.organization_id = theirs.organization_id
    where theirs.user_id = target_user
      and mine.user_id = (select auth.uid())
  );
$$;

create function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), ''),
    lower(coalesce(new.email, ''))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

create function public.handle_auth_user_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
    set email = lower(coalesce(new.email, '')),
        full_name = coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), full_name),
        updated_at = now()
    where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_updated
  after update of email, raw_user_meta_data on auth.users
  for each row execute function public.handle_auth_user_update();

create function public.create_organization(org_name text, org_slug text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
  new_org_id uuid;
  normalized_slug text;
begin
  if current_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if length(trim(org_name)) < 2 or length(trim(org_name)) > 120 then
    raise exception 'Organization name must be between 2 and 120 characters' using errcode = '22023';
  end if;
  normalized_slug := trim(both '-' from regexp_replace(lower(trim(org_slug)), '[^a-z0-9]+', '-', 'g'));
  if normalized_slug = '' or length(normalized_slug) > 120 then
    raise exception 'Organization slug is invalid' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.organization_members m
    where m.user_id = current_user_id
  ) then
    raise exception 'This account already belongs to a workspace' using errcode = '23505';
  end if;

  insert into public.organizations (name, slug)
  values (trim(org_name), normalized_slug)
  returning id into new_org_id;

  insert into public.organization_members (organization_id, user_id, role)
  values (new_org_id, current_user_id, 'owner');

  insert into public.profiles (id, active_organization_id)
  values (current_user_id, new_org_id)
  on conflict (id) do update
    set active_organization_id = excluded.active_organization_id,
        updated_at = now();

  return new_org_id;
end;
$$;

create function public.create_org_invitation(
  target_org uuid,
  invite_email text,
  invite_role public.organization_role,
  raw_token text
)
returns table(invitation_id uuid, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_email text := lower(trim(invite_email));
begin
  if not public.has_org_role(target_org, array['owner', 'admin']::public.organization_role[]) then
    raise exception 'Insufficient organization permissions' using errcode = '42501';
  end if;
  if invite_role not in ('admin', 'accountant', 'viewer') then
    raise exception 'Invalid invitation role' using errcode = '22023';
  end if;
  if normalized_email = '' or normalized_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'A valid invitation email is required' using errcode = '22023';
  end if;
  if raw_token is null or length(raw_token) < 32 then
    raise exception 'Invalid invitation token' using errcode = '22023';
  end if;

  update public.organization_invitations i
    set status = 'revoked', updated_at = now()
    where i.organization_id = target_org
      and lower(i.email) = normalized_email
      and i.status = 'pending';

  return query
    insert into public.organization_invitations (
      organization_id, email, role, token_hash, invited_by
    )
    values (
      target_org,
      normalized_email,
      invite_role,
      encode(extensions.digest(raw_token, 'sha256'), 'hex'),
      (select auth.uid())
    )
    returning id, organization_invitations.expires_at;
end;
$$;

create function public.accept_org_invitation(raw_token text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
  current_email text := lower(coalesce((select auth.jwt() ->> 'email'), ''));
  invitation public.organization_invitations%rowtype;
begin
  if current_user_id is null or current_email = '' then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select i.* into invitation
    from public.organization_invitations i
    where i.token_hash = encode(extensions.digest(raw_token, 'sha256'), 'hex')
      and lower(i.email) = current_email
      and i.status = 'pending'
      and i.expires_at > now()
    for update;

  if not found then
    raise exception 'Invitation is invalid, expired, or for a different account' using errcode = '22023';
  end if;

  insert into public.organization_members (organization_id, user_id, role)
  values (invitation.organization_id, current_user_id, invitation.role)
  on conflict (organization_id, user_id) do nothing;

  update public.organization_invitations
    set status = 'accepted', accepted_at = now(), updated_at = now()
    where id = invitation.id;

  update public.profiles
    set active_organization_id = invitation.organization_id,
        updated_at = now()
    where id = current_user_id;

  return invitation.organization_id;
end;
$$;

create function public.update_org_member_role(
  target_org uuid,
  target_user uuid,
  target_role public.organization_role
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.has_org_role(target_org, array['owner', 'admin']::public.organization_role[]) then
    raise exception 'Insufficient organization permissions' using errcode = '42501';
  end if;
  if target_role not in ('admin', 'accountant', 'viewer') then
    raise exception 'Only staff roles can be assigned' using errcode = '22023';
  end if;
  if target_user = (select auth.uid()) then
    raise exception 'You cannot change your own role here' using errcode = '42501';
  end if;
  if exists (
    select 1
    from public.organization_members m
    where m.organization_id = target_org
      and m.user_id = target_user
      and m.role = 'owner'
  ) then
    raise exception 'Organization owner role cannot be changed' using errcode = '42501';
  end if;

  update public.organization_members
    set role = target_role,
        updated_at = now()
    where organization_id = target_org
      and user_id = target_user;
end;
$$;

create function public.audit_client_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.audit_logs (organization_id, actor_id, action, entity_type, entity_id, details)
  values (
    coalesce(new.organization_id, old.organization_id),
    (select auth.uid()),
    lower(tg_op),
    'client',
    coalesce(new.id, old.id),
    case when tg_op = 'DELETE'
      then jsonb_build_object('company', old.company)
      else jsonb_build_object('company', new.company, 'status', new.status)
    end
  );
  return coalesce(new, old);
end;
$$;

create trigger clients_audit_log
  after insert or update or delete on public.clients
  for each row execute function public.audit_client_change();

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'organizations', 'profiles', 'organization_members', 'organization_invitations',
    'clients', 'request_templates', 'template_items', 'document_requests',
    'request_items', 'documents', 'reminder_sequences', 'reminder_jobs', 'audit_logs'
  ] loop
    if exists (
      select 1 from information_schema.columns c
      where c.table_schema = 'public'
        and c.table_name = table_name
        and c.column_name = 'updated_at'
    ) then
      execute format(
        'create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
        table_name, table_name
      );
    end if;
  end loop;
end;
$$;

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.organization_members enable row level security;
alter table public.organization_invitations enable row level security;
alter table public.clients enable row level security;
alter table public.request_templates enable row level security;
alter table public.template_items enable row level security;
alter table public.document_requests enable row level security;
alter table public.request_items enable row level security;
alter table public.documents enable row level security;
alter table public.reminder_sequences enable row level security;
alter table public.reminder_jobs enable row level security;
alter table public.audit_logs enable row level security;

revoke all on all tables in schema public from anon;
grant select on public.organizations, public.profiles, public.organization_members,
  public.organization_invitations, public.clients, public.request_templates,
  public.template_items, public.document_requests, public.request_items,
  public.documents, public.reminder_sequences, public.reminder_jobs,
  public.audit_logs to authenticated;
grant update on public.organizations, public.profiles, public.organization_members to authenticated;
grant insert, update, delete on public.clients, public.request_templates,
  public.template_items, public.document_requests, public.request_items,
  public.documents, public.reminder_sequences, public.reminder_jobs to authenticated;

create policy "organizations_select_member"
  on public.organizations for select to authenticated
  using ((select public.is_org_member(id)));
create policy "organizations_update_admin"
  on public.organizations for update to authenticated
  using ((select public.has_org_role(id, array['owner', 'admin']::public.organization_role[])))
  with check ((select public.has_org_role(id, array['owner', 'admin']::public.organization_role[])));

create policy "profiles_select_self_or_colleague"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.are_org_colleagues(id)));
create policy "profiles_update_self"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (
    id = (select auth.uid())
    and (active_organization_id is null or (select public.is_org_member(active_organization_id)))
  );

create policy "organization_members_select_member"
  on public.organization_members for select to authenticated
  using ((select public.is_org_member(organization_id)));
create policy "organization_members_update_owner"
  on public.organization_members for update to authenticated
  using ((select public.has_org_role(organization_id, array['owner']::public.organization_role[])))
  with check ((select public.has_org_role(organization_id, array['owner']::public.organization_role[])));
create policy "organization_members_delete_admin"
  on public.organization_members for delete to authenticated
  using (
    user_id <> (select auth.uid())
    and (select public.has_org_role(organization_id, array['owner', 'admin']::public.organization_role[]))
  );

create policy "organization_invitations_select_admin"
  on public.organization_invitations for select to authenticated
  using ((select public.has_org_role(organization_id, array['owner', 'admin']::public.organization_role[])));

create policy "clients_select_member"
  on public.clients for select to authenticated
  using ((select public.is_org_member(organization_id)));
create policy "clients_insert_manager"
  on public.clients for insert to authenticated
  with check (
    (select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[]))
    and (assigned_to is null or assigned_to = (select auth.uid())
      or (select public.has_org_role(organization_id, array['owner', 'admin']::public.organization_role[])))
  );
create policy "clients_update_manager"
  on public.clients for update to authenticated
  using (
    (select public.has_org_role(organization_id, array['owner', 'admin']::public.organization_role[]))
    or (
      (select public.has_org_role(organization_id, array['accountant']::public.organization_role[]))
      and (assigned_to is null or assigned_to = (select auth.uid()))
    )
  )
  with check (
    (select public.has_org_role(organization_id, array['owner', 'admin']::public.organization_role[]))
    or (
      (select public.has_org_role(organization_id, array['accountant']::public.organization_role[]))
      and (assigned_to is null or assigned_to = (select auth.uid()))
    )
  );
create policy "clients_delete_admin"
  on public.clients for delete to authenticated
  using ((select public.has_org_role(organization_id, array['owner', 'admin']::public.organization_role[])));

create policy "request_templates_select_member"
  on public.request_templates for select to authenticated
  using ((select public.is_org_member(organization_id)));
create policy "request_templates_manage_accounting"
  on public.request_templates for all to authenticated
  using ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])))
  with check ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])));

create policy "template_items_select_member"
  on public.template_items for select to authenticated
  using ((select public.is_org_member(organization_id)));
create policy "template_items_manage_accounting"
  on public.template_items for all to authenticated
  using ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])))
  with check ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])));

create policy "document_requests_select_member"
  on public.document_requests for select to authenticated
  using ((select public.is_org_member(organization_id)));
create policy "document_requests_manage_accounting"
  on public.document_requests for all to authenticated
  using ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])))
  with check ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])));

create policy "request_items_select_member"
  on public.request_items for select to authenticated
  using ((select public.is_org_member(organization_id)));
create policy "request_items_manage_accounting"
  on public.request_items for all to authenticated
  using ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])))
  with check ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])));

create policy "documents_select_member"
  on public.documents for select to authenticated
  using ((select public.is_org_member(organization_id)));
create policy "documents_manage_accounting"
  on public.documents for all to authenticated
  using ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])))
  with check ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])));

create policy "reminder_sequences_select_member"
  on public.reminder_sequences for select to authenticated
  using ((select public.is_org_member(organization_id)));
create policy "reminder_sequences_manage_accounting"
  on public.reminder_sequences for all to authenticated
  using ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])))
  with check ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])));

create policy "reminder_jobs_select_member"
  on public.reminder_jobs for select to authenticated
  using ((select public.is_org_member(organization_id)));
create policy "reminder_jobs_manage_accounting"
  on public.reminder_jobs for all to authenticated
  using ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])))
  with check ((select public.has_org_role(organization_id, array['owner', 'admin', 'accountant']::public.organization_role[])));

create policy "audit_logs_select_admin"
  on public.audit_logs for select to authenticated
  using ((select public.has_org_role(organization_id, array['owner', 'admin']::public.organization_role[])));

revoke all on function public.is_org_member(uuid) from public, anon;
revoke all on function public.has_org_role(uuid, public.organization_role[]) from public, anon;
revoke all on function public.are_org_colleagues(uuid) from public, anon;
revoke all on function public.create_organization(text, text) from public, anon;
revoke all on function public.create_org_invitation(uuid, text, public.organization_role, text) from public, anon;
revoke all on function public.accept_org_invitation(text) from public, anon;
revoke all on function public.update_org_member_role(uuid, uuid, public.organization_role) from public, anon;
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.handle_new_auth_user() from public, anon, authenticated;
revoke all on function public.handle_auth_user_update() from public, anon, authenticated;
revoke all on function public.audit_client_change() from public, anon, authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_role(uuid, public.organization_role[]) to authenticated;
grant execute on function public.are_org_colleagues(uuid) to authenticated;
grant execute on function public.create_organization(text, text) to authenticated;
grant execute on function public.create_org_invitation(uuid, text, public.organization_role, text) to authenticated;
grant execute on function public.accept_org_invitation(text) to authenticated;
grant execute on function public.update_org_member_role(uuid, uuid, public.organization_role) to authenticated;
