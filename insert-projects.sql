-- Insert project data with real image URLs
-- วิธีใช้:
-- 1. แทนที่ URL รูปภาพด้านล่างด้วย URL จริงของคุณ
-- 2. คัดลอกโค้ดนี้ไปรันใน Supabase SQL Editor
-- 3. SQL Editor จะรันด้วย service role จึงสามารถข้ามผ่าน RLS policy ได้

-- ลบข้อมูลเก่าทั้งหมด
DELETE FROM projects;

-- เพิ่มข้อมูลโปรเจกต์ใหม่
-- แทนที่ 'YOUR_IMAGE_URL_HERE' ด้วย URL รูปภาพจริงของคุณ
INSERT INTO projects (title, description, image_url, gallery_images, category, status, order_index)
VALUES
  (
    'Meaw Meaw Match-3!',
    'เกมตกปลาขนมสุดคิ้วที่เล่นง่ายได้ทุกเวลา!',
    'https://rwrshzipymlosprnpezu.supabase.co/storage/v1/object/public/project-images/assets/projects/meaw-meaw-match3/cover.jpg',
    ARRAY[
      'https://rwrshzipymlosprnpezu.supabase.co/storage/v1/object/public/project-images/assets/projects/meaw-meaw-match3/gallery/g1.jpg',
      'https://rwrshzipymlosprnpezu.supabase.co/storage/v1/object/public/project-images/assets/projects/meaw-meaw-match3/gallery/g2.jpg'
    ],
    'game',
    'completed',
    1
  ),
  (
    'Fellow Fellow',
    'เปิดโลกใหม่ สร้างมิตรภาพและการผจญภัยในโลกอนาคตที่มนุษย์และสิ่งมีชีวิตต่างดาวอยู่ร่วมกันพร้อมคู่หู Fellow 6 ธาตุ องค์ประกอบทักษะการ์ดแบบเรียลไทม์',
    'https://rwrshzipymlosprnpezu.supabase.co/storage/v1/object/public/project-images/assets/projects/fellow-fellow/cover.jpg',
    ARRAY[]::text[],
    'game',
    'in-progress',
    2
  ),
  (
    'Soul Booster',
    '3D Action RPG ที่เน้นการต่อสู้และพลัง Soul เสริมตัวละคร',
    'https://your-image-url.com/soul-booster-cover.jpg',
    ARRAY[]::text[],
    'game',
    'planned',
    3
  ),
  (
    'Pocket Guardian Tail',
    'RPG ยุทธวิธีแบบเทิร์นเบส ผสมผสานโลกแบบ Isometric ในฐานะผู้พิทักษ์ ต่อสู้กับ Monster และฟื้นฟู Pocket World ที่สูญเสียสมดุล',
    'https://rwrshzipymlosprnpezu.supabase.co/storage/v1/object/public/project-images/assets/projects/pocket-guardian-tail/cover.jpg',
    ARRAY[
      'https://rwrshzipymlosprnpezu.supabase.co/storage/v1/object/public/project-images/assets/projects/pocket-guardian-tail/gallery/g1.png'
    ],
    'game',
    'in-progress',
    4
  );

-- ตรวจสอบผลลัพธ์
SELECT
  id,
  title,
  category,
  status,
  order_index,
  image_url,
  array_length(gallery_images, 1) as gallery_count
FROM projects
ORDER BY order_index;
