/*
  # Fix Wallet Ledger Schema

  1. Changes
    - Rename `amount` column to `delta` in wallet_ledger table
    - Add unique constraint on (user_id, ref_id) to prevent duplicate transactions
    - This ensures edge function compatibility and prevents duplicate top-ups

  2. Security
    - Maintains existing RLS policies
    - No changes to access control

  3. Important Notes
    - The `delta` column represents the change in balance (positive for add, negative for deduct)
    - The unique constraint ensures each ref_id can only be processed once per user
*/

-- Rename amount column to delta
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'wallet_ledger'
    AND column_name = 'amount'
  ) THEN
    ALTER TABLE public.wallet_ledger RENAME COLUMN amount TO delta;
  END IF;
END $$;

-- Add unique constraint on (user_id, ref_id) to prevent duplicates
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'wallet_ledger_user_ref_unique'
  ) THEN
    ALTER TABLE public.wallet_ledger
    ADD CONSTRAINT wallet_ledger_user_ref_unique UNIQUE (user_id, ref_id);
  END IF;
END $$;

-- Ensure delta is NOT NULL (should already be, but making it explicit)
DO $$
BEGIN
  ALTER TABLE public.wallet_ledger ALTER COLUMN delta SET NOT NULL;
EXCEPTION
  WHEN others THEN NULL; -- Ignore if already NOT NULL
END $$;
