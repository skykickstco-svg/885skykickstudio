/*
  # Create Coin Packages System

  ## 1. New Tables

  ### `coin_packages`
  - `id` (uuid, primary key) - Unique package identifier
  - `name` (text) - Package name (e.g., "Starter", "Popular")
  - `base_amount` (integer) - Base coin amount
  - `bonus_amount` (integer) - Bonus coin amount
  - `total_amount` (integer) - Total coins (base + bonus)
  - `price_usd` (numeric) - Price in USD
  - `price_display` (text) - Formatted price display (e.g., "$0.99")
  - `icon_type` (text) - Icon identifier (coins, zap, star, crown, diamond)
  - `gradient` (text) - Tailwind gradient classes
  - `badge_type` (text, nullable) - Badge type (popular, best_value, null)
  - `badge_text` (text, nullable) - Custom badge text (Thai or English)
  - `display_order` (integer) - Sort order for display
  - `is_active` (boolean) - Whether package is available for purchase
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## 2. Security

  - Enable RLS on `coin_packages` table
  - Public can view active packages (for display on shop page)
  - Authenticated users can view all packages (for admin management)
  - Only authenticated users can insert/update/delete packages (admin only)

  ## 3. Initial Data

  - 60 coins for $0.99
  - 300+30 coins for $4.99
  - 1,000+100 coins for $14.99 (Popular badge: "ยอดนิยม")
  - 2,000+350 coins for $29.99
  - 5,000+1,000 coins for $69.99 (Best Value badge: "คุ้มสุด")
*/

-- Create coin_packages table
CREATE TABLE IF NOT EXISTS public.coin_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  base_amount integer NOT NULL CHECK (base_amount > 0),
  bonus_amount integer NOT NULL DEFAULT 0 CHECK (bonus_amount >= 0),
  total_amount integer NOT NULL CHECK (total_amount > 0),
  price_usd numeric(10, 2) NOT NULL CHECK (price_usd > 0),
  price_display text NOT NULL,
  icon_type text NOT NULL DEFAULT 'coins',
  gradient text NOT NULL,
  badge_type text,
  badge_text text,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_coin_packages_active_order ON public.coin_packages(is_active, display_order);

-- Enable Row Level Security
ALTER TABLE public.coin_packages ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Public can view active packages
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'coin_packages' AND policyname = 'Anyone can view active coin packages'
  ) THEN
    CREATE POLICY "Anyone can view active coin packages"
      ON public.coin_packages
      FOR SELECT
      USING (is_active = true);
  END IF;
END $$;

-- RLS Policy: Authenticated users can view all packages (for admin)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'coin_packages' AND policyname = 'Authenticated users can view all packages'
  ) THEN
    CREATE POLICY "Authenticated users can view all packages"
      ON public.coin_packages
      FOR SELECT
      TO authenticated
      USING (true);
  END IF;
END $$;

-- RLS Policy: Authenticated users can insert packages
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'coin_packages' AND policyname = 'Authenticated users can insert packages'
  ) THEN
    CREATE POLICY "Authenticated users can insert packages"
      ON public.coin_packages
      FOR INSERT
      TO authenticated
      WITH CHECK (true);
  END IF;
END $$;

-- RLS Policy: Authenticated users can update packages
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'coin_packages' AND policyname = 'Authenticated users can update packages'
  ) THEN
    CREATE POLICY "Authenticated users can update packages"
      ON public.coin_packages
      FOR UPDATE
      TO authenticated
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

-- RLS Policy: Authenticated users can delete packages
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'coin_packages' AND policyname = 'Authenticated users can delete packages'
  ) THEN
    CREATE POLICY "Authenticated users can delete packages"
      ON public.coin_packages
      FOR DELETE
      TO authenticated
      USING (true);
  END IF;
END $$;

-- Trigger to auto-update updated_at on coin_packages
DROP TRIGGER IF EXISTS update_coin_packages_updated_at ON public.coin_packages;
CREATE TRIGGER update_coin_packages_updated_at
  BEFORE UPDATE ON public.coin_packages
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert initial coin packages
INSERT INTO public.coin_packages (name, base_amount, bonus_amount, total_amount, price_usd, price_display, icon_type, gradient, badge_type, badge_text, display_order)
VALUES
  ('Starter', 60, 0, 60, 0.99, '$0.99', 'coins', 'from-blue-600 to-blue-700', NULL, NULL, 1),
  ('Plus', 300, 30, 330, 4.99, '$4.99', 'zap', 'from-emerald-600 to-emerald-700', NULL, NULL, 2),
  ('Popular', 1000, 100, 1100, 14.99, '$14.99', 'star', 'from-amber-600 to-orange-700', 'popular', 'ยอดนิยม', 3),
  ('Pro', 2000, 350, 2350, 29.99, '$29.99', 'crown', 'from-purple-600 to-purple-700', NULL, NULL, 4),
  ('Ultimate', 5000, 1000, 6000, 69.99, '$69.99', 'diamond', 'from-pink-600 to-rose-700', 'best_value', 'คุ้มสุด', 5)
ON CONFLICT DO NOTHING;
