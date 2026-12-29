-- Table access for the API roles.
-- Projects that don't expose new tables automatically create them with no
-- privileges, so every read fails with "permission denied for table ...".
-- Safe to run more than once. Changes no data.

grant usage on schema public to anon, authenticated, service_role;

-- The server (secret key): full access to this site's tables.
grant select, insert, update, delete on
  public.public_wishes, public.public_gallery, public.site_settings,
  public.private_memories, public.private_letter, public.love_reasons,
  public.music_tracks, public.treasure_stages, public.mystery_gifts,
  public.private_progress, public.admin_users, public.admin_audit_logs,
  public.rate_limits
  to service_role;

-- The public key: read only, on the three public tables. Row Level Security
-- still limits it to approved wishes and rows marked public. Private and
-- admin tables stay closed.
grant select on public.public_wishes, public.public_gallery, public.site_settings
  to anon, authenticated;
