import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { X, Save } from 'lucide-react';

interface Setting {
  id: string;
  section: string;
  key: string;
  value: string;
  type: string;
}

interface HomeSectionSettings {
  [key: string]: {
    [key: string]: Setting;
  };
}

export default function HomeSettingsForm() {
  const [settings, setSettings] = useState<HomeSectionSettings>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('header');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('home_settings')
        .select('*');

      if (error) throw error;

      const grouped: HomeSectionSettings = {};
      data?.forEach(setting => {
        if (!grouped[setting.section]) {
          grouped[setting.section] = {};
        }
        grouped[setting.section][setting.key] = setting;
      });

      setSettings(grouped);
    } catch (error) {
      console.error('Error fetching settings:', error);
      alert('เกิดข้อผิดพลาดในการโหลดการตั้งค่า');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (section: string, key: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: {
          ...prev[section]?.[key],
          value
        }
      }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      for (const section in settings) {
        for (const key in settings[section]) {
          const setting = settings[section][key];
          const { error } = await supabase
            .from('home_settings')
            .update({ value: setting.value, updated_at: new Date().toISOString() })
            .eq('id', setting.id);

          if (error) throw error;
        }
      }
      alert('บันทึกการตั้งค่าสำเร็จ');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-slate-600">กำลังโหลด...</p>
      </div>
    );
  }

  const sections = Object.keys(settings);

  return (
    <div className="space-y-6">
      <div className="flex gap-2 flex-wrap">
        {sections.map(section => (
          <button
            key={section}
            onClick={() => setActiveSection(section)}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              activeSection === section
                ? 'bg-blue-500 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {section.charAt(0).toUpperCase() + section.slice(1)}
          </button>
        ))}
      </div>

      {activeSection && settings[activeSection] && (
        <div className="bg-white rounded-2xl shadow-sm p-8 space-y-6">
          {Object.entries(settings[activeSection]).map(([key, setting]) => (
            <div key={setting.id}>
              <label className="block text-sm font-semibold text-slate-700 mb-3 capitalize">
                {key.replace(/_/g, ' ')}
              </label>
              {setting.type === 'richtext' ? (
                <textarea
                  value={setting.value}
                  onChange={(e) => handleChange(activeSection, key, e.target.value)}
                  rows={6}
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              ) : (
                <input
                  type={setting.type === 'email' ? 'email' : setting.type === 'url' ? 'url' : 'text'}
                  value={setting.value}
                  onChange={(e) => handleChange(activeSection, key, e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              )}
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-slate-400 transition-colors shadow-sm hover:shadow-md"
        >
          <Save className="w-5 h-5" />
          {saving ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
        </button>
      </div>
    </div>
  );
}
