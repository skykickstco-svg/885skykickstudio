/*
  # Create Storage Bucket for Project Images

  1. Storage Bucket
    - Create bucket named 'project-images'
    - Public bucket for easy access to project images
    - Organized folders:
      - assets/projects/meaw-meaw-match3/
      - assets/projects/fellow-fellow/
      - assets/projects/soul-booster/
      - assets/projects/pocket-guardian-tail/

  2. Security
    - Enable public access for reading images
    - Restrict uploads to authenticated users only
    - Allow authenticated users to upload, update, and delete images
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'project-images',
  'project-images',
  true,
  52428800,
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view project images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'project-images');

CREATE POLICY "Authenticated users can upload project images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'project-images');

CREATE POLICY "Authenticated users can update project images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'project-images')
WITH CHECK (bucket_id = 'project-images');

CREATE POLICY "Authenticated users can delete project images"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'project-images');
