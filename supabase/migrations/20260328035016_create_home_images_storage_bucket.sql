/*
  # Create Storage bucket for home page images

  1. New Storage Bucket
    - `home-images` - For storing home page images (logo, game headers, team photos)

  2. Security
    - Public access for reading images
    - Admin-only access for uploading/deleting
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('home-images', 'home-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public access to home images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'home-images');

CREATE POLICY "Admin can upload home images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'home-images'
    AND (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean = true
  );

CREATE POLICY "Admin can delete home images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'home-images'
    AND (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean = true
  );
