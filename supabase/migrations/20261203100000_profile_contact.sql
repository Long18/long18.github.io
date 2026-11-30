-- Profile contact: phone and birthday (D46; local only until the owner applies it remotely, D28).
-- The profile table's RLS policies and grants are table-wide, so the new columns need none of their own.

ALTER TABLE public.profile
  ADD COLUMN phone text,
  ADD COLUMN birthday date;
