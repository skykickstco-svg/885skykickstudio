import { useState, useEffect } from 'react';
import { Menu, X, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const logo = 'https://raw.githubusercontent.com/sopwerdream/data-Studio-Game-/refs/heads/main/SKYKICK_LOGO_2.png';

interface Project {
  id: string;
  title: string;
  description: string;
  image_url: string;
  gallery_images: string[];
  category: string;
  status: string;
  order_index: number;
}

function Projects() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('order_index', { ascending: true });

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...Array.from(new Set(projects.map(p => p.category)))];
  const filteredProjects = selectedCategory === 'all'
    ? projects
    : projects.filter(p => p.category === selectedCategory);

  const menuItems = [
    { id: 'home', label: 'หน้าแรก', path: '/' },
    { id: 'projects', label: 'โปรเจค', path: '/projects' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-blue-50">
      <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-md shadow-lg z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/')}>
              <img src={logo} alt="SkyKick Studio" className="h-12 w-auto" />
            </div>

            <div className="hidden md:flex space-x-8">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className={`font-medium transition-all duration-300 hover:text-pink-500 hover:scale-110 ${
                    item.path === '/projects' ? 'text-pink-500 font-bold' : 'text-gray-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden bg-white border-t">
            <div className="px-4 py-4 space-y-3">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    navigate(item.path);
                    setIsMenuOpen(false);
                  }}
                  className={`block w-full text-left px-4 py-3 rounded-lg transition-all duration-300 ${
                    item.path === '/projects'
                      ? 'bg-pink-500 text-white'
                      : 'hover:bg-gray-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      <section className="pt-32 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-gray-600 hover:text-pink-500 transition-colors"
            >
              <ArrowLeft size={20} />
              <span>กลับหน้าแรก</span>
            </button>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-center mb-8 bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
            โปรเจคของเรา
          </h1>
          <p className="text-xl text-center text-gray-600 mb-12 max-w-3xl mx-auto">
            รวมผลงานและโปรเจคที่เราได้พัฒนาและสร้างสรรค์
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-100 shadow'
                }`}
              >
                {category === 'all' ? 'ทั้งหมด' : category}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
              <p className="mt-4 text-gray-600">กำลังโหลด...</p>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="text-center py-20">
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-12 max-w-2xl mx-auto">
                <h3 className="text-2xl font-bold mb-4 text-gray-800">ยังไม่มีโปรเจค</h3>
                <p className="text-gray-600 mb-8">
                  ขณะนี้ยังไม่มีโปรเจคในหมวดหมู่นี้ กรุณาเพิ่มโปรเจคใหม่ผ่านฐานข้อมูล
                </p>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => navigate(`/projects/${project.id}`)}
                  className="bg-white rounded-3xl shadow-xl overflow-hidden transform hover:scale-105 hover:shadow-2xl transition-all duration-500 cursor-pointer"
                >
                  <div className="aspect-video bg-gradient-to-br from-pink-200 to-purple-200 overflow-hidden">
                    {project.image_url ? (
                      <img
                        src={project.image_url}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <span>ไม่มีรูปภาพ</span>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-3 py-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs rounded-full">
                        {project.category}
                      </span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        project.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : project.status === 'in-progress'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {project.status === 'completed' ? 'เสร็จสิ้น' :
                         project.status === 'in-progress' ? 'กำลังดำเนินการ' : 'วางแผน'}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-gray-800">{project.title}</h3>
                    <p className="text-gray-600 text-sm line-clamp-3">{project.description}</p>
                    {project.gallery_images && project.gallery_images.length > 0 && (
                      <div className="mt-4 grid grid-cols-4 gap-1.5">
                        {project.gallery_images.slice(0, 4).map((img, idx) => (
                          <div key={idx} className="aspect-square rounded-lg overflow-hidden bg-gray-200">
                            <img src={img} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                          </div>
                        ))}
                        {project.gallery_images.length > 4 && (
                          <div className="aspect-square rounded-lg bg-gray-200 flex items-center justify-center text-gray-600 text-xs font-semibold">
                            +{project.gallery_images.length - 4}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <footer className="bg-gray-900 text-white py-12 px-4 mt-20">
        <div className="max-w-7xl mx-auto text-center">
          <img src={logo} alt="SkyKick Studio" className="h-16 w-auto mx-auto mb-6 opacity-80" />
          <p className="text-lg mb-4">SkyKick Studio – เกมเล็ก หัวใจใหญ่</p>
          <p className="text-gray-400">© 2025 SkyKick Studio – All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Projects;
