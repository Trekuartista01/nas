-- Accessories were dropped from the site (Dec 2026). Removes the table (its policies and
-- audit trigger go with it) and its entries in the admin history.
drop table if exists public.accessories cascade;
delete from public.audit_log where entity = 'accessories';
