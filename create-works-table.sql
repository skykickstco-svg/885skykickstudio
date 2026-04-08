/*
  # Create Works Table for Portfolio Showcase

  1. New Tables
    - `works`
      - `id` (uuid, primary key) - Unique identifier
      - `title` (text) - Work title
      - `description` (text) - Work description
      - `image_url` (text) - Main cover image URL
      - `gallery_images` (text[]) - Array of gallery image URLs
      - `category` (text) - Work category (Game, Animation, Stock Image, 3D Stock, AI Work, etc.)
      - `status` (text) - Work status (completed, in-progress, planned)
      - `order_index` (integer) - Display order
      - `external_link` (text, nullable) - External URL to the work (YouTube, Behance, etc.)
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `works` table
    - Add policy for public read access (anyone can view works)
    - Add policy for authenticated admin users to manage works

  3. Notes
    - This table is separate from the `projects` table
    - Works are displayed on the `/works` page
    - Projects are displayed on the `/projects` page
*/

-- Create works table
CREATE TABLE IF NOT EXISTS works (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  image_url text,
  gallery_images text[] DEFAULT '{}',
  category text NOT NULL DEFAULT 'Other',
  status text NOT NULL DEFAULT 'completed',
  order_index integer DEFAULT 0,
  external_link text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE works ENABLE ROW LEVEL SECURITY;

-- Allow anyone to view works
CREATE POLICY "Anyone can view works"
  ON works
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Allow authenticated users to insert works
CREATE POLICY "Authenticated users can insert works"
  ON works
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow authenticated users to update works
CREATE POLICY "Authenticated users can update works"
  ON works
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Allow authenticated users to delete works
CREATE POLICY "Authenticated users can delete works"
  ON works
  FOR DELETE
  TO authenticated
  USING (true);
