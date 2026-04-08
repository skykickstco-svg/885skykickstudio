import { useState, FormEvent, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { X, Upload, Trash2, Image as ImageIcon } from 'lucide-react';

interface Project {
  id?: string;
  title: string;
  description: string;
  image_url: string | null;
  gallery_images: string[];
  category: string;
  status: string;
  order_index: number;
  external_link?: string | null;
}

interface ProjectFormProps {
  project?: Project;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function ProjectForm({ project, onSuccess, onCancel }: ProjectFormProps) {
  const [title, setTitle] = useState(project?.title || '');
  const [description, setDescription] = useState(project?.description || '');
  const [category, setCategory] = useState(project?.category || 'game');
  const [status, setStatus] = useState(project?.status || 'completed');
  const [orderIndex, setOrderIndex] = useState(project?.order_index || 0);
  const [externalLink, setExternalLink] = useState(project?.external_link || '');
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [mainImageUrl, setMainImageUrl] = useState(project?.image_url || '');
  const [mainImageUrlInput, setMainImageUrlInput] = useState('');
  const [galleryImages, setGalleryImages] = useState<File[]>([]);
  const [galleryImageUrls, setGalleryImageUrls] = useState<string[]>(project?.gallery_images || []);
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState('');

  const createProjectSlug = (title: string): string => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const uploadImage = async (file: File, projectSlug: string, type: 'cover' | 'gallery', index?: number): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    let fileName: string;
    let filePath: string;

    if (type === 'cover') {
      fileName = `cover.${fileExt}`;
      filePath = `assets/projects/${projectSlug}/${fileName}`;
    } else {
      fileName = `g${index! + 1}.${fileExt}`;
      filePath = `assets/projects/${projectSlug}/gallery/${fileName}`;
    }

    const { error: uploadError } = await supabase.storage
      .from('project-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('project-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setUploadProgress('');

    try {
      const projectSlug = createProjectSlug(title);
      let finalMainImageUrl = mainImageUrl;
      let finalGalleryUrls = [...galleryImageUrls];

      if (mainImage) {
        setUploadProgress('กำลังอัปโหลดรูปหลัก...');
        finalMainImageUrl = await uploadImage(mainImage, projectSlug, 'cover');
      }

      if (galleryImages.length > 0) {
        setUploadProgress('กำลังอัปโหลดรูปแกลเลอรี...');
        const uploadedUrls = await Promise.all(
          galleryImages.map((file, index) => uploadImage(file, projectSlug, 'gallery', galleryImageUrls.length + index))
        );
        finalGalleryUrls = [...finalGalleryUrls, ...uploadedUrls];
      }

      setUploadProgress('กำลังบันทึกข้อมูล...');

      const projectData = {
        title,
        description,
        image_url: finalMainImageUrl,
        gallery_images: finalGalleryUrls,
        category,
        status,
        order_index: orderIndex,
        external_link: externalLink || null,
        updated_at: new Date().toISOString(),
      };

      if (project?.id) {
        const { error: updateError } = await supabase
          .from('projects')
          .update(projectData)
          .eq('id', project.id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('projects')
          .insert([projectData]);

        if (insertError) throw insertError;
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาด');
    } finally {
      setLoading(false);
      setUploadProgress('');
    }
  };

  const removeGalleryImage = (index: number) => {
    setGalleryImageUrls(prev => prev.filter((_, i) => i !== index));
  };

  const addMainImageFromUrl = () => {
    if (mainImageUrlInput.trim()) {
      setMainImageUrl(mainImageUrlInput.trim());
      setMainImageUrlInput('');
      setMainImage(null);
    }
  };

  const addGalleryImageFromUrl = () => {
    if (galleryUrlInput.trim()) {
      setGalleryImageUrls(prev => [...prev, galleryUrlInput.trim()]);
      setGalleryUrlInput('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-2xl font-bold text-slate-800">
            {project ? 'แก้ไขโปรเจค' : 'เพิ่มโปรเจคใหม่'}
          </h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {uploadProgress && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-600 text-sm">{uploadProgress}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                ชื่อโปรเจค *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="เช่น Meaw Meaw Match3"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                คำอธิบาย
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                placeholder="อธิบายรายละเอียดโปรเจค..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                หมวดหมู่ *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="Game">Game</option>
                <option value="Animation">Animation</option>
                <option value="Stock Image">Stock Image</option>
                <option value="3D Stock">3D Stock</option>
                <option value="AI Work">AI Work</option>
                <option value="Design">Design</option>
                <option value="Illustration">Illustration</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                สถานะ *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="completed">Completed</option>
                <option value="in-progress">In Progress</option>
                <option value="planned">Planned</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                ลำดับการแสดงผล
              </label>
              <input
                type="number"
                value={orderIndex}
                onChange={(e) => setOrderIndex(parseInt(e.target.value))}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="0"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                ลิงก์ไปยังผลงานภายนอก (ถ้ามี)
              </label>
              <input
                type="url"
                value={externalLink}
                onChange={(e) => setExternalLink(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="https://youtube.com/... หรือ https://behance.net/..."
              />
              <p className="text-xs text-slate-500 mt-1">
                ใส่ลิงก์ไปยัง YouTube, Behance, ArtStation หรือเว็บไซต์อื่นๆ ที่มีผลงานนี้
              </p>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                รูปภาพหลัก
              </label>
              {mainImageUrl && (
                <div className="mb-3 relative inline-block">
                  <img src={mainImageUrl} alt="Main" className="h-32 w-auto rounded-lg object-cover shadow-md" />
                  <button
                    type="button"
                    onClick={() => {
                      setMainImageUrl('');
                      setMainImage(null);
                    }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 shadow-lg"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={mainImageUrlInput}
                    onChange={(e) => setMainImageUrlInput(e.target.value)}
                    placeholder="วาง URL รูปภาพที่นี่"
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={addMainImageFromUrl}
                    disabled={!mainImageUrlInput.trim()}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    เพิ่ม URL
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex-1 border-t border-slate-300"></div>
                  <span className="text-xs text-slate-500">หรือ</span>
                  <div className="flex-1 border-t border-slate-300"></div>
                </div>

                <label className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors">
                  <Upload className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {mainImage ? mainImage.name : 'อัพโหลดไฟล์'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      setMainImage(e.target.files?.[0] || null);
                      setMainImageUrl('');
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                รูปภาพแกลเลอรี ({galleryImageUrls.length} รูป)
              </label>

              {galleryImageUrls.length > 0 && (
                <div className="grid grid-cols-5 gap-3 mb-4">
                  {galleryImageUrls.map((url, index) => (
                    <div key={index} className="relative group">
                      <img src={url} alt={`Gallery ${index + 1}`} className="w-full h-20 rounded-lg object-cover shadow-sm" />
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={galleryUrlInput}
                    onChange={(e) => setGalleryUrlInput(e.target.value)}
                    placeholder="วาง URL รูปภาพแกลเลอรี"
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={addGalleryImageFromUrl}
                    disabled={!galleryUrlInput.trim()}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    เพิ่ม URL
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex-1 border-t border-slate-300"></div>
                  <span className="text-xs text-slate-500">หรือ</span>
                  <div className="flex-1 border-t border-slate-300"></div>
                </div>

                <label className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors inline-flex">
                  <ImageIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    อัพโหลดไฟล์ ({galleryImages.length} ไฟล์)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => setGalleryImages(Array.from(e.target.files || []))}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-6 border-t border-slate-200">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
