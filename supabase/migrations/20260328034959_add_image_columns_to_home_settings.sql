/*
  # Add Image URL columns to home_settings

  1. New Columns
    - `gameHeader_image_url` - Main game header image
    - `gameCat1_image_url` - Game category 1 image
    - `gameCat2_image_url` - Game category 2 image
    - `logo_image_url` - Studio logo
    - `eChaeImg_image_url` - Team member E-CHAE image
    - `autImg_image_url` - Team member AUT image
    - `phaoImg_image_url` - Team member Phao image
    - `cloudImg_image_url` - Cloud animation image
    - `ufoImg_image_url` - UFO animation image

  2. Changes
    - Added image URL storage to home_settings table for managing home page images

  3. Security
    - RLS policies already enabled on home_settings table
    - Images will be stored in Supabase Storage bucket
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'home_settings' AND column_name = 'gameHeader_image_url'
  ) THEN
    ALTER TABLE home_settings ADD COLUMN gameHeader_image_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'home_settings' AND column_name = 'gameCat1_image_url'
  ) THEN
    ALTER TABLE home_settings ADD COLUMN gameCat1_image_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'home_settings' AND column_name = 'gameCat2_image_url'
  ) THEN
    ALTER TABLE home_settings ADD COLUMN gameCat2_image_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'home_settings' AND column_name = 'logo_image_url'
  ) THEN
    ALTER TABLE home_settings ADD COLUMN logo_image_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'home_settings' AND column_name = 'eChaeImg_image_url'
  ) THEN
    ALTER TABLE home_settings ADD COLUMN eChaeImg_image_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'home_settings' AND column_name = 'autImg_image_url'
  ) THEN
    ALTER TABLE home_settings ADD COLUMN autImg_image_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'home_settings' AND column_name = 'phaoImg_image_url'
  ) THEN
    ALTER TABLE home_settings ADD COLUMN phaoImg_image_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'home_settings' AND column_name = 'cloudImg_image_url'
  ) THEN
    ALTER TABLE home_settings ADD COLUMN cloudImg_image_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'home_settings' AND column_name = 'ufoImg_image_url'
  ) THEN
    ALTER TABLE home_settings ADD COLUMN ufoImg_image_url text;
  END IF;
END $$;
