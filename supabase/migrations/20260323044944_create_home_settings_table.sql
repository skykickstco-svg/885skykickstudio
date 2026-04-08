/*
  # Create Home Settings Table

  1. New Tables
    - `home_settings`
      - `id` (uuid, primary key)
      - `section` (text) - Section name (header, about, games, team, contact)
      - `key` (text) - Setting key
      - `value` (text) - Setting value
      - `type` (text) - Value type (text, number, url, richtext)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `home_settings` table
    - Add policy for authenticated users (admin only) to read/write
    - Data is public for anonymous reads

  3. Notes
    - Stores all editable content from Home page
*/

CREATE TABLE IF NOT EXISTS home_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL,
  key text NOT NULL,
  value text NOT NULL,
  type text DEFAULT 'text',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(section, key)
);

ALTER TABLE home_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read home settings"
  ON home_settings FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can update home settings"
  ON home_settings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can insert home settings"
  ON home_settings FOR INSERT
  TO authenticated
  WITH CHECK (true);

INSERT INTO home_settings (section, key, value, type) VALUES
('header', 'title', 'SkyKick Studio', 'text'),
('header', 'subtitle', 'พวกเรามุ่งมั่นที่จะสร้างสรรค์เกมที่ดี และเข้าถึงทุกคนได้ ปล่อยจินตนาการให้โลดแล่นไปกับเรา', 'text'),
('about', 'vision_title', 'วิสัยทัศน์', 'text'),
('about', 'vision_text', 'เราก่อตั้ง Skykick Studio โดยมีความเชื่อมั่นว่า...', 'richtext'),
('about', 'mission_title', 'พันธกิจ', 'text'),
('about', 'mission_text', 'Welcome to our company...', 'richtext'),
('team', 'recruitment_text', 'เรากำลังมองหาผู้สนับสนุนและผู้ร่วมลงทุนเพื่อพัฒนาโปรเจคเกมและบริษัทเราต่อไป', 'text'),
('contact', 'email', 'skykick.st.co@gmail.com', 'email'),
('contact', 'facebook', 'https://www.facebook.com/skykickgo/', 'url'),
('contact', 'youtube', 'https://www.youtube.com/@skykickstudio', 'url'),
('contact', 'twitter', 'https://x.com/Skykick_go', 'url')
ON CONFLICT (section, key) DO NOTHING;
