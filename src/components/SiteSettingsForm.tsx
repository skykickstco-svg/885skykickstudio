import React, { useState, useEffect } from 'react';
import { Upload, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SiteSetting {
  id: string;
  setting_key: string;
  image_url: string | null;
}

interface ImageUpload {
  file: File | null;
  preview: string | null;
}

export function SiteSettingsForm() {
  const [settings, setSettings] = useState<Record<string, SiteSetting>>({});
  const [uploads, setUploads] = useState<Record<string, ImageUpload>>({
    favicon: { file: null, preview: null },
    apple_touch_icon: { file: null, preview: null },
    og_image: { file: null, preview: null },
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*');

      if (error) throw error;

      const settingsMap: Record<string, SiteSetting> = {};
      data?.forEach((setting) => {
        settingsMap[setting.setting_key] = setting;
      });
      setSettings(settingsMap);
    } catch (error: any) {
      console.error('Error fetching settings:', error);
      setMessage({ type: 'error', text: 'Failed to load settings' });
    }
  };

  const handleFileChange = (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const preview = URL.createObjectURL(file);
      setUploads((prev) => ({
        ...prev,
        [key]: { file, preview },
      }));
    }
  };

  const uploadImage = async (key: string, file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${key}-${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('site-assets')
      .upload(filePath, file, { upsert: true });

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage
      .from('site-assets')
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      for (const [key, upload] of Object.entries(uploads)) {
        if (upload.file) {
          const imageUrl = await uploadImage(key, upload.file);

          const existingSetting = settings[key];
          if (existingSetting) {
            const { error } = await supabase
              .from('site_settings')
              .update({ image_url: imageUrl, updated_at: new Date().toISOString() })
              .eq('setting_key', key);

            if (error) throw error;
          } else {
            const { error } = await supabase
              .from('site_settings')
              .insert({ setting_key: key, image_url: imageUrl });

            if (error) throw error;
          }
        }
      }

      setMessage({ type: 'success', text: 'Site settings updated successfully!' });
      setUploads({
        favicon: { file: null, preview: null },
        apple_touch_icon: { file: null, preview: null },
        og_image: { file: null, preview: null },
      });
      await fetchSettings();
    } catch (error: any) {
      console.error('Error updating settings:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to update settings' });
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (key: string) => {
    if (uploads[key]?.preview) return uploads[key].preview;
    if (settings[key]?.image_url) return settings[key].image_url;
    return null;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {message && (
        <div
          className={`p-4 rounded-lg flex items-center gap-2 ${
            message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Favicon
            <span className="text-gray-500 text-xs ml-1">(16x16 or 32x32)</span>
          </label>
          <div className="space-y-2">
            {getImageUrl('favicon') && (
              <div className="w-16 h-16 border rounded-lg overflow-hidden bg-white p-2">
                <img
                  src={getImageUrl('favicon')!}
                  alt="Favicon preview"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            <label className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 cursor-pointer transition">
              <Upload className="w-4 h-4" />
              <span className="text-sm">Choose File</span>
              <input
                type="file"
                accept="image/png,image/x-icon,image/svg+xml"
                onChange={(e) => handleFileChange('favicon', e)}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Apple Touch Icon
            <span className="text-gray-500 text-xs ml-1">(180x180)</span>
          </label>
          <div className="space-y-2">
            {getImageUrl('apple_touch_icon') && (
              <div className="w-16 h-16 border rounded-lg overflow-hidden bg-white">
                <img
                  src={getImageUrl('apple_touch_icon')!}
                  alt="Apple touch icon preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <label className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 cursor-pointer transition">
              <Upload className="w-4 h-4" />
              <span className="text-sm">Choose File</span>
              <input
                type="file"
                accept="image/png"
                onChange={(e) => handleFileChange('apple_touch_icon', e)}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            OG Image
            <span className="text-gray-500 text-xs ml-1">(1200x630)</span>
          </label>
          <div className="space-y-2">
            {getImageUrl('og_image') && (
              <div className="w-full aspect-[1200/630] border rounded-lg overflow-hidden bg-white">
                <img
                  src={getImageUrl('og_image')!}
                  alt="OG image preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <label className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 cursor-pointer transition">
              <Upload className="w-4 h-4" />
              <span className="text-sm">Choose File</span>
              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={(e) => handleFileChange('og_image', e)}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading || !Object.values(uploads).some((u) => u.file)}
          className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          <Save className="w-4 h-4" />
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
