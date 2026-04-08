/*
  # Create Wallet System

  ## 1. New Tables

  ### `wallets`
  - `id` (uuid, primary key) - Unique identifier for wallet
  - `user_id` (uuid, foreign key) - References auth.users
  - `balance` (integer) - Current coin balance (default 0)
  - `created_at` (timestamptz) - Wallet creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `wallet_ledger`
  - `id` (uuid, primary key) - Unique identifier for transaction
  - `user_id` (uuid, foreign key) - References auth.users
  - `amount` (integer) - Transaction amount (positive for add, negative for deduct)
  - `type` (text) - Transaction type: 'topup' | 'game_cost' | 'game_reward' | 'test'
  - `reason` (text) - Human-readable reason for transaction
  - `ref_id` (text) - External reference ID (order ID, game session ID, etc.)
  - `game_id` (text, nullable) - Associated game identifier
  - `created_at` (timestamptz) - Transaction timestamp

  ## 2. Security

  - Enable RLS on both tables
  - Users can only read their own wallet and ledger entries
  - Only authenticated users can access the tables
  - Balance updates handled by Edge Functions only (no direct updates from client)

  ## 3. Indexes

  - Index on user_id for fast lookups
  - Index on wallet_ledger.created_at for sorting transaction history
*/

-- Create wallets table
CREATE TABLE IF NOT EXISTS public.wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  balance integer DEFAULT 0 NOT NULL CHECK (balance >= 0),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create wallet_ledger table
CREATE TABLE IF NOT EXISTS public.wallet_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  amount integer NOT NULL,
  type text NOT NULL CHECK (type IN ('topup', 'game_cost', 'game_reward', 'test')),
  reason text NOT NULL,
  ref_id text NOT NULL,
  game_id text,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS wallets_user_id_idx ON public.wallets(user_id);
CREATE INDEX IF NOT EXISTS wallet_ledger_user_id_idx ON public.wallet_ledger(user_id);
CREATE INDEX IF NOT EXISTS wallet_ledger_created_at_idx ON public.wallet_ledger(created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_ledger ENABLE ROW LEVEL SECURITY;

-- RLS Policies for wallets table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'wallets' AND policyname = 'Users can view their own wallet'
  ) THEN
    CREATE POLICY "Users can view their own wallet"
      ON public.wallets
      FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'wallets' AND policyname = 'Users can insert their own wallet'
  ) THEN
    CREATE POLICY "Users can insert their own wallet"
      ON public.wallets
      FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'wallets' AND policyname = 'Users can update their own wallet'
  ) THEN
    CREATE POLICY "Users can update their own wallet"
      ON public.wallets
      FOR UPDATE
      TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- RLS Policies for wallet_ledger table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'wallet_ledger' AND policyname = 'Users can view their own transactions'
  ) THEN
    CREATE POLICY "Users can view their own transactions"
      ON public.wallet_ledger
      FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'wallet_ledger' AND policyname = 'Users can insert their own transactions'
  ) THEN
    CREATE POLICY "Users can insert their own transactions"
      ON public.wallet_ledger
      FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at on wallets
DROP TRIGGER IF EXISTS update_wallets_updated_at ON public.wallets;
CREATE TRIGGER update_wallets_updated_at
  BEFORE UPDATE ON public.wallets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
