-- The app uses Supabase's server-side secret key. RLS bypass alone is not
-- enough when tables were created by the database owner, so grant the
-- server role the privileges required by the API routes.

grant usage on schema public to service_role;

grant select, insert, update, delete on table
  public.teams,
  public.participants,
  public.checkin_events,
  public.admin_users,
  public.audit_logs
to service_role;

grant usage, select on all sequences in schema public to service_role;
