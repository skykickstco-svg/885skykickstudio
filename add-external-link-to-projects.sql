/*
  # Add External Link Column to Projects Table

  This migration adds an external_link column to the existing projects table
  to support linking to external portfolios (YouTube, Behance, ArtStation, etc.)
*/

-- Add external_link column to projects table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'external_link'
  ) THEN
    ALTER TABLE projects ADD COLUMN external_link text;
  END IF;
END $$;
