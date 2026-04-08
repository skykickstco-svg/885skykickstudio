import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface CoinPackage {
  id: string;
  name: string;
  base_amount: number;
  bonus_amount: number;
  total_amount: number;
  price_usd: number;
  price_display: string;
  icon_type: string;
  gradient: string;
  badge_type: string | null;
  badge_text: string | null;
  display_order: number;
  is_active: boolean;
}

interface CoinPackageFormProps {
  package?: CoinPackage;
  onSuccess: () => void;
  onCancel: () => void;
}

const iconTypes = ['coins', 'zap', 'star', 'crown', 'diamond'];
const badgeTypes = ['', 'popular', 'best_value'];
const gradients = [
  'from-blue-600 to-blue-700',
  'from-emerald-600 to-emerald-700',
  'from-amber-600 to-orange-700',
  'from-purple-600 to-purple-700',
  'from-pink-600 to-rose-700',
  'from-red-600 to-red-700',
  'from-cyan-600 to-cyan-700',
];

export default function CoinPackageForm({ package: pkg, onSuccess, onCancel }: CoinPackageFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: pkg?.name || '',
    base_amount: pkg?.base_amount || 0,
    bonus_amount: pkg?.bonus_amount || 0,
    price_usd: pkg?.price_usd || 0,
    icon_type: pkg?.icon_type || 'coins',
    gradient: pkg?.gradient || 'from-blue-600 to-blue-700',
    badge_type: pkg?.badge_type || '',
    badge_text: pkg?.badge_text || '',
    display_order: pkg?.display_order || 0,
    is_active: pkg?.is_active ?? true,
  });

  const totalAmount = formData.base_amount + formData.bonus_amount;
  const priceDisplay = `$${formData.price_usd.toFixed(2)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        total_amount: totalAmount,
        price_display: priceDisplay,
        badge_type: formData.badge_type || null,
        badge_text: formData.badge_text || null,
      };

      if (pkg) {
        const { error } = await supabase
          .from('coin_packages')
          .update(payload)
          .eq('id', pkg.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('coin_packages')
          .insert([payload]);

        if (error) throw error;
      }

      onSuccess();
    } catch (error) {
      console.error('Error saving package:', error);
      alert('เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-800">
            {pkg ? 'แก้ไข Coin Package' : 'เพิ่ม Coin Package ใหม่'}
          </h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Package Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Display Order
              </label>
              <input
                type="number"
                value={formData.display_order}
                onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Base Amount
              </label>
              <input
                type="number"
                value={formData.base_amount}
                onChange={(e) => setFormData({ ...formData, base_amount: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                min="1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Bonus Amount
              </label>
              <input
                type="number"
                value={formData.bonus_amount}
                onChange={(e) => setFormData({ ...formData, bonus_amount: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Total ({totalAmount})
              </label>
              <input
                type="text"
                value={totalAmount}
                disabled
                className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Price (USD)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.01"
                value={formData.price_usd}
                onChange={(e) => setFormData({ ...formData, price_usd: parseFloat(e.target.value) || 0 })}
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                min="0.01"
              />
              <div className="px-4 py-2 bg-slate-100 border border-slate-300 rounded-lg text-slate-700 font-medium">
                {priceDisplay}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Icon Type
              </label>
              <select
                value={formData.icon_type}
                onChange={(e) => setFormData({ ...formData, icon_type: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {iconTypes.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Gradient
              </label>
              <select
                value={formData.gradient}
                onChange={(e) => setFormData({ ...formData, gradient: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {gradients.map((gradient) => (
                  <option key={gradient} value={gradient}>
                    {gradient}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Badge Type
              </label>
              <select
                value={formData.badge_type}
                onChange={(e) => setFormData({ ...formData, badge_type: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {badgeTypes.map((badge) => (
                  <option key={badge} value={badge}>
                    {badge || 'None'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Badge Text
              </label>
              <input
                type="text"
                value={formData.badge_text}
                onChange={(e) => setFormData({ ...formData, badge_text: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., ยอดนิยม, คุ้มสุด"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-slate-700">Active (แสดงในหน้า Shop)</span>
            </label>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-200">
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
