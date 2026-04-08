import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import ProjectForm from '../components/ProjectForm';
import WorkForm from '../components/WorkForm';
import { SiteSettingsForm } from '../components/SiteSettingsForm';
import CoinPackageForm from '../components/CoinPackageForm';
import HomeSettingsForm from '../components/HomeSettingsForm';
import {
  Plus,
  CreditCard as Edit,
  Trash2,
  LogOut,
  Image as ImageIcon,
  ArrowUpDown,
  Settings,
  Coins as CoinsIcon,
  Home
} from 'lucide-react';

const ADMIN_EMAIL = 'skykick.st.co@gmail.com';

interface Project {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  gallery_images: string[];
  category: string;
  status: string;
  order_index: number;
  external_link?: string | null;
  created_at: string;
}

interface Work {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  gallery_images: string[];
  category: string;
  status: string;
  order_index: number;
  external_link?: string | null;
  created_at: string;
}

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
  created_at: string;
}

export default function Admin() {
  const [activeTab, setActiveTab] = useState<'projects' | 'works' | 'settings' | 'coins' | 'home'>('projects');
  const [projects, setProjects] = useState<Project[]>([]);
  const [works, setWorks] = useState<Work[]>([]);
  const [coinPackages, setCoinPackages] = useState<CoinPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showWorkForm, setShowWorkForm] = useState(false);
  const [showCoinPackageForm, setShowCoinPackageForm] = useState(false);

  const [editingProject, setEditingProject] = useState<Project | undefined>();
  const [editingWork, setEditingWork] = useState<Work | undefined>();
  const [editingCoinPackage, setEditingCoinPackage] = useState<CoinPackage | undefined>();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchAllData();
    }
  }, [isAuthenticated]);

  const checkAuth = async () => {
    try {
      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (!session) {
        navigate('/admin/login', { replace: true });
        return;
      }

      if (session.user.email !== ADMIN_EMAIL) {
        await supabase.auth.signOut();
        navigate('/', { replace: true });
        return;
      }

      setIsAuthenticated(true);
    } catch (error) {
      console.error('Error checking admin auth:', error);
      navigate('/admin/login', { replace: true });
    } finally {
      setCheckingAuth(false);
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    await Promise.all([
      fetchProjects(),
      fetchWorks(),
      fetchCoinPackages()
    ]);
    setLoading(false);
  };

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('order_index', { ascending: true });

      if (error) throw error;

      console.log('PROJECTS DATA:', data);
      setProjects(data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setProjects([]);
    }
  };

  const fetchWorks = async () => {
    try {
      const { data, error } = await supabase
        .from('works')
        .select('*')
        .order('order_index', { ascending: true });

      if (error) throw error;

      console.log('WORKS DATA:', data);
      setWorks(data || []);
    } catch (error) {
      console.error('Error fetching works:', error);
      setWorks([]);
    }
  };

  const fetchCoinPackages = async () => {
    try {
      const { data, error } = await supabase
        .from('coin_packages')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;

      console.log('COIN PACKAGES DATA:', data);
      setCoinPackages(data || []);
    } catch (error) {
      console.error('Error fetching coin packages:', error);
      setCoinPackages([]);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    navigate('/admin/login', { replace: true });
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบโปรเจคนี้?')) return;

    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchProjects();
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('เกิดข้อผิดพลาดในการลบโปรเจค');
    }
  };

  const handleDeleteWork = async (id: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบผลงานนี้?')) return;

    try {
      const { error } = await supabase
        .from('works')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchWorks();
    } catch (error) {
      console.error('Error deleting work:', error);
      alert('เกิดข้อผิดพลาดในการลบผลงาน');
    }
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setShowProjectForm(true);
  };

  const handleEditWork = (work: Work) => {
    setEditingWork(work);
    setShowWorkForm(true);
  };

  const handleAddNewProject = () => {
    setEditingProject(undefined);
    setShowProjectForm(true);
  };

  const handleAddNewWork = () => {
    setEditingWork(undefined);
    setShowWorkForm(true);
  };

  const handleProjectFormSuccess = async () => {
    setShowProjectForm(false);
    setEditingProject(undefined);
    await fetchProjects();
  };

  const handleWorkFormSuccess = async () => {
    setShowWorkForm(false);
    setEditingWork(undefined);
    await fetchWorks();
  };

  const handleProjectFormCancel = () => {
    setShowProjectForm(false);
    setEditingProject(undefined);
  };

  const handleWorkFormCancel = () => {
    setShowWorkForm(false);
    setEditingWork(undefined);
  };

  const handleDeleteCoinPackage = async (id: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ที่จะลบแพ็คเกจนี้?')) return;

    try {
      const { error } = await supabase
        .from('coin_packages')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchCoinPackages();
    } catch (error) {
      console.error('Error deleting coin package:', error);
      alert('เกิดข้อผิดพลาดในการลบแพ็คเกจ');
    }
  };

  const handleEditCoinPackage = (pkg: CoinPackage) => {
    setEditingCoinPackage(pkg);
    setShowCoinPackageForm(true);
  };

  const handleAddNewCoinPackage = () => {
    setEditingCoinPackage(undefined);
    setShowCoinPackageForm(true);
  };

  const handleCoinPackageFormSuccess = async () => {
    setShowCoinPackageForm(false);
    setEditingCoinPackage(undefined);
    await fetchCoinPackages();
  };

  const handleCoinPackageFormCancel = () => {
    setShowCoinPackageForm(false);
    setEditingCoinPackage(undefined);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-600">กำลังตรวจสอบสิทธิ์...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-600">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  const currentItems = activeTab === 'projects' ? projects : activeTab === 'works' ? works : [];
  const currentCount = currentItems.length;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
              <p className="text-sm text-slate-500">จัดการโปรเจคและผลงาน</p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
              >
                ดูเว็บไซต์
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                ออกจากระบบ
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm mb-6 overflow-hidden">
          <div className="flex border-b border-slate-200 flex-wrap">
            <button
              onClick={() => setActiveTab('projects')}
              className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                activeTab === 'projects'
                  ? 'bg-blue-500 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Projects ({projects.length})
            </button>
            <button
              onClick={() => setActiveTab('works')}
              className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                activeTab === 'works'
                  ? 'bg-green-600 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Works ({works.length})
            </button>
            <button
              onClick={() => setActiveTab('coins')}
              className={`flex-1 px-6 py-4 font-semibold transition-colors flex items-center justify-center gap-2 ${
                activeTab === 'coins'
                  ? 'bg-amber-600 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <CoinsIcon className="w-4 h-4" />
              Coin Packages ({coinPackages.length})
            </button>
            <button
              onClick={() => setActiveTab('home')}
              className={`flex-1 px-6 py-4 font-semibold transition-colors flex items-center justify-center gap-2 ${
                activeTab === 'home'
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Home className="w-4 h-4" />
              Home Page
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex-1 px-6 py-4 font-semibold transition-colors flex items-center justify-center gap-2 ${
                activeTab === 'settings'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Settings className="w-4 h-4" />
              Site Settings
            </button>
          </div>
        </div>

        <main>
          {activeTab === 'home' ? (
            <div>
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-slate-800">Home Page Settings</h2>
                <p className="text-sm text-slate-500 mt-1">
                  แก้ไขข้อความและข้อมูลในหน้าแรก (Header, About, Team, Contact)
                </p>
              </div>
              <div className="bg-white rounded-2xl shadow-sm p-8">
                <HomeSettingsForm />
              </div>
            </div>
          ) : activeTab === 'settings' ? (
            <div>
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-slate-800">Site Settings</h2>
                <p className="text-sm text-slate-500 mt-1">
                  จัดการรูปภาพสำหรับเว็บไซต์ (Favicon, Apple Touch Icon, OG Image)
                </p>
              </div>
              <div className="bg-white rounded-2xl shadow-sm p-8">
                <SiteSettingsForm />
              </div>
            </div>
          ) : activeTab === 'coins' ? (
            <div>
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-800">
                    Coin Packages ({coinPackages.length})
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    จัดการแพ็คเกจเหรียญที่แสดงในหน้า Shop
                  </p>
                </div>
                <button
                  onClick={handleAddNewCoinPackage}
                  className="flex items-center gap-2 px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors shadow-sm hover:shadow-md"
                >
                  <Plus className="w-5 h-5" />
                  เพิ่มแพ็คเกจใหม่
                </button>
              </div>

              {coinPackages.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
                  <div className="max-w-md mx-auto">
                    <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CoinsIcon className="w-10 h-10 text-amber-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-800 mb-2">
                      ยังไม่มีแพ็คเกจ
                    </h3>
                    <p className="text-slate-500 mb-6">
                      เพิ่มแพ็คเกจเหรียญแรกของคุณ
                    </p>
                    <button
                      onClick={handleAddNewCoinPackage}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                      เพิ่มแพ็คเกจใหม่
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {coinPackages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden"
                    >
                      <div className="flex items-center p-6">
                        <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${pkg.gradient} flex items-center justify-center text-white flex-shrink-0 shadow-lg`}>
                          <CoinsIcon className="w-8 h-8" />
                        </div>

                        <div className="flex-1 ml-6">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-slate-800">{pkg.name}</h3>
                            <span className="flex items-center gap-1 px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                              <ArrowUpDown className="w-3 h-3" />
                              {pkg.display_order}
                            </span>
                            {pkg.badge_text && (
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                pkg.badge_type === 'best_value'
                                  ? 'bg-pink-100 text-pink-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}>
                                {pkg.badge_text}
                              </span>
                            )}
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              pkg.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {pkg.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </div>

                          <div className="flex items-center gap-4 text-sm">
                            <div className="text-slate-600">
                              <span className="font-semibold">Base:</span> {pkg.base_amount.toLocaleString()}
                            </div>
                            {pkg.bonus_amount > 0 && (
                              <div className="text-emerald-600">
                                <span className="font-semibold">Bonus:</span> +{pkg.bonus_amount.toLocaleString()}
                              </div>
                            )}
                            <div className="text-blue-600">
                              <span className="font-semibold">Total:</span> {pkg.total_amount.toLocaleString()}
                            </div>
                            <div className="text-slate-800 font-bold text-lg ml-auto">
                              {pkg.price_display}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                          <button
                            onClick={() => handleEditCoinPackage(pkg)}
                            className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="แก้ไข"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCoinPackage(pkg.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="ลบ"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-800">
                    {activeTab === 'projects' ? 'โปรเจคทั้งหมด' : 'ผลงานทั้งหมด'} ({currentCount})
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    {activeTab === 'projects'
                      ? 'จัดการโปรเจคที่แสดงในหน้า /projects'
                      : 'จัดการผลงานที่แสดงในหน้า /works'}
                  </p>
                </div>
                <button
                  onClick={activeTab === 'projects' ? handleAddNewProject : handleAddNewWork}
                  className={`flex items-center gap-2 px-6 py-3 text-white rounded-lg transition-colors shadow-sm hover:shadow-md ${
                    activeTab === 'projects'
                      ? 'bg-blue-500 hover:bg-blue-600'
                      : 'bg-green-600 hover:bg-green-700'
                  }`}
                >
                  <Plus className="w-5 h-5" />
                  {activeTab === 'projects' ? 'เพิ่มโปรเจคใหม่' : 'เพิ่มผลงานใหม่'}
                </button>
              </div>

              {currentItems.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
                  <div className="max-w-md mx-auto">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${
                      activeTab === 'projects' ? 'bg-blue-100' : 'bg-green-100'
                    }`}>
                      <ImageIcon className={`w-10 h-10 ${
                        activeTab === 'projects' ? 'text-blue-400' : 'text-green-500'
                      }`} />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-800 mb-2">
                      {activeTab === 'projects' ? 'ยังไม่มีโปรเจค' : 'ยังไม่มีผลงาน'}
                    </h3>
                    <p className="text-slate-500 mb-6">
                      {activeTab === 'projects'
                        ? 'เริ่มต้นสร้างโปรเจคแรกของคุณตอนนี้เลย'
                        : 'เริ่มต้นเพิ่มผลงานแรกของคุณตอนนี้เลย'}
                    </p>
                    <button
                      onClick={activeTab === 'projects' ? handleAddNewProject : handleAddNewWork}
                      className={`inline-flex items-center gap-2 px-6 py-3 text-white rounded-lg transition-colors ${
                        activeTab === 'projects'
                          ? 'bg-blue-500 hover:bg-blue-600'
                          : 'bg-green-600 hover:bg-green-700'
                      }`}
                    >
                      <Plus className="w-5 h-5" />
                      {activeTab === 'projects' ? 'เพิ่มโปรเจคใหม่' : 'เพิ่มผลงานใหม่'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {currentItems.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden"
                    >
                      <div className="flex flex-col md:flex-row">
                        <div className="w-full md:w-48 h-48 bg-slate-100 flex-shrink-0">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon className="w-12 h-12 text-slate-300" />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 p-6">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-xl font-bold text-slate-800">
                                  {item.title}
                                </h3>
                                <span className="flex items-center gap-1 px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                                  <ArrowUpDown className="w-3 h-3" />
                                  {item.order_index}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 mb-3">
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  activeTab === 'projects'
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-green-100 text-green-700'
                                }`}>
                                  {item.category}
                                </span>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  item.status === 'completed'
                                    ? 'bg-green-100 text-green-700'
                                    : item.status === 'in-progress'
                                      ? 'bg-yellow-100 text-yellow-700'
                                      : 'bg-slate-100 text-slate-700'
                                }`}>
                                  {item.status}
                                </span>
                                {item.gallery_images.length > 0 && (
                                  <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-xs font-medium">
                                    {item.gallery_images.length} รูป
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              <button
                                onClick={() => activeTab === 'projects' ? handleEditProject(item as Project) : handleEditWork(item as Work)}
                                className={`p-2 rounded-lg transition-colors ${
                                  activeTab === 'projects'
                                    ? 'text-blue-600 hover:bg-blue-50'
                                    : 'text-green-600 hover:bg-green-50'
                                }`}
                                title="แก้ไข"
                              >
                                <Edit className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => activeTab === 'projects' ? handleDeleteProject(item.id) : handleDeleteWork(item.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="ลบ"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          </div>

                          <p className="text-slate-600 text-sm line-clamp-2">
                            {item.description || 'ไม่มีคำอธิบาย'}
                          </p>

                          {item.external_link && (
                            <div className="mt-3">
                              <a
                                href={item.external_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1"
                              >
                                <span className="truncate">{item.external_link}</span>
                              </a>
                            </div>
                          )}

                          <div className="mt-4 pt-4 border-t border-slate-100">
                            <p className="text-xs text-slate-400">
                              สร้างเมื่อ: {new Date(item.created_at).toLocaleDateString('th-TH', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {showProjectForm && (
        <ProjectForm
          project={editingProject}
          onSuccess={handleProjectFormSuccess}
          onCancel={handleProjectFormCancel}
        />
      )}

      {showWorkForm && (
        <WorkForm
          work={editingWork}
          onSuccess={handleWorkFormSuccess}
          onCancel={handleWorkFormCancel}
        />
      )}

      {showCoinPackageForm && (
        <CoinPackageForm
          package={editingCoinPackage}
          onSuccess={handleCoinPackageFormSuccess}
          onCancel={handleCoinPackageFormCancel}
        />
      )}
    </div>
  );
}