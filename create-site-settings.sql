/*
  # Create Site Settings Table

  1. New Tables
    - `site_settings`
      - `id` (uuid, primary key) - Unique identifier
      - `setting_key` (text, unique) - Key for the setting (favicon, apple_touch_icon, og_image)
      - `image_url` (text) - URL to the image
      - `updated_at` (timestamptz) - Last update timestamp
      - `created_at` (timestamptz) - Creation timestamp

  2. Storage
    - Create `site-assets` bucket for storing site images (favicon, icons, og-image)
    - Enable public access for site assets

  3. Security
    - Enable RLS on `site_settings` table
    - Add policy for public to read settings
    - Add policy for authenticated users to manage settings
    - Add storage policies for site-assets bucket

  4. Initial Data
    - Insert default entries for favicon, apple_touch_icon, og_image
*/

-- Create site_settings table
CREATE TABLE IF NOT EXISTS site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text UNIQUE NOT NULL,
  image_url text,
  updated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Policies for site_settings
DROP POLICY IF EXISTS "Anyone can read site settings" ON site_settings;
CREATE POLICY "Anyone can read site settings"
  ON site_settings FOR SELECT
  TO public
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert site settings" ON site_settings;
CREATE POLICY "Authenticated users can insert site settings"
  ON site_settings FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can update site settings" ON site_settings;
CREATE POLICY "Authenticated users can update site settings"
  ON site_settings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can delete site settings" ON site_settings;
CREATE POLICY "Authenticated users can delete site settings"
  ON site_settings FOR DELETE
  TO authenticated
  USING (true);

-- Create storage bucket for site assets
INSERT INTO storage.buckets (id, name, public)
VALUES ('site-assets', 'site-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for site-assets bucket
DROP POLICY IF EXISTS "Public can view site assets" ON storage.objects;
CREATE POLICY "Public can view site assets"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'site-assets');

DROP POLICY IF EXISTS "Authenticated users can upload site assets" ON storage.objects;
CREATE POLICY "Authenticated users can upload site assets"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'site-assets');

DROP POLICY IF EXISTS "Authenticated users can update site assets" ON storage.objects;
CREATE POLICY "Authenticated users can update site assets"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'site-assets')
  WITH CHECK (bucket_id = 'site-assets');

DROP POLICY IF EXISTS "Authenticated users can delete site assets" ON storage.objects;
CREATE POLICY "Authenticated users can delete site assets"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'site-assets');

-- Insert default settings
INSERT INTO site_settings (setting_key, image_url)
VALUES
  ('favicon', '/favicon.png'),
  ('apple_touch_icon', '/apple-touch-icon.png'),
  ('og_image', '/og-image.png')
ON CONFLICT (setting_key) DO NOTHING;
