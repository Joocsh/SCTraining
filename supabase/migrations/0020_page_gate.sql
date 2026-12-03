-- ══════════════════════════════════════════════════════════
-- 0020: page gate for the self-hosted web server.
-- nginx asks these two functions (GET /rest/v1/rpc/...) with the visitor's
-- session token before it serves a page:
--   sc_require_user()   any signed-in account, else HTTP 401
--   sc_require_staff()  admin or coach, else HTTP 403 (401 if signed out)
-- PostgREST turns SQLSTATE 'PTxxx' into HTTP status xxx.
-- ══════════════════════════════════════════════════════════

create or replace function public.sc_require_user()
returns boolean
language plpgsql stable
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise sqlstate 'PT401' using message = 'Sign in required';
  end if;
  return true;
end
$$;

create or replace function public.sc_require_staff()
returns boolean
language plpgsql stable
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise sqlstate 'PT401' using message = 'Sign in required';
  end if;
  if not private.is_staff() then
    raise sqlstate 'PT403' using message = 'Staff only';
  end if;
  return true;
end
$$;

revoke all on function public.sc_require_user() from public;
revoke all on function public.sc_require_staff() from public;
grant execute on function public.sc_require_user() to anon, authenticated;
grant execute on function public.sc_require_staff() to anon, authenticated;
