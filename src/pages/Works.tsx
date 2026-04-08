import { useState, useEffect } from 'react';
import { Menu, X, ArrowLeft, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const logo = 'https://raw.githubusercontent.com/sopwerdream/data-Studio-Game-/refs/heads/main/SKYKICK_LOGO_2.png';

interface Work {
  id: string;
  title: string;
  description: string;
  image_url: string;
  gallery_images: string[];
  category: string;
  status: string;
  order_index: number;
  external_link?: string | null;
}

function Works() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [works, setWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    fetchWorks();
  }, []);

  useEffect(() => {
    if (isAutoPlaying && works.length > 0) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % works.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isAutoPlaying, works.length]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const fetchWorks = async () => {
    try {
      const { data, error } = await supabase
        .from('works')
        .select('*')
        .order('order_index', { ascending: true });

      if (error) throw error;
      setWorks(data || []);
    } catch (error) {
      console.error('Error fetching works:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...Array.from(new Set(works.map(w => w.category)))];
  const filteredWorks = selectedCategory === 'all'
    ? works
    : works.filter(w => w.category === selectedCategory);

  const featuredWorks = works.slice(0, 5);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % featuredWorks.length);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + featuredWorks.length) % featuredWorks.length);
    setIsAutoPlaying(false);
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const menuItems = [
    { id: 'home', label: 'หน้าแรก', path: '/' },
    { id: 'projects', label: 'โปรเจค', path: '/projects' },
    { id: 'works', label: 'ผลงานของเรา', path: '/works' },
  ];

  const parallaxX = (mousePosition.x / window.innerWidth - 0.5) * 20;
  const parallaxY = (mousePosition.y / window.innerHeight - 0.5) * 20;

  return (
    <div className="min-h-screen bg-white">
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
                    item.path === '/works' ? 'text-pink-500 font-bold' : 'text-gray-700'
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
                    item.path === '/works'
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

      <section className="pt-20 min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 animate-pulse"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center min-h-[calc(100vh-10rem)]">
            <div className="space-y-8 animate-fade-in">
              <div className="space-y-4">
                <h1 className="text-6xl md:text-7xl font-bold text-white leading-tight animate-slide-up">
                  ผลงานของเรา
                </h1>
                <p className="text-xl md:text-2xl text-gray-300 leading-relaxed animate-slide-up delay-100">
                  สร้างสรรค์ผลงานที่โดดเด่นด้วยความมุ่งมั่นและความคิดสร้างสรรค์
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 animate-slide-up delay-200">
                <button
                  onClick={() => scrollToSection('all-works')}
                  className="px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full font-semibold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
                >
                  ดูโปรเจกต์ทั้งหมด
                </button>
                <button
                  onClick={() => navigate('/#contact')}
                  className="px-8 py-4 bg-white/10 backdrop-blur-md text-white border-2 border-white/30 rounded-full font-semibold text-lg shadow-xl hover:bg-white/20 hover:scale-105 transition-all duration-300"
                >
                  ติดต่อเรา
                </button>
              </div>
            </div>

            <div className="relative animate-fade-in delay-300">
              {works.length > 0 && works[0]?.image_url && (
                <div
                  className="relative rounded-3xl overflow-hidden shadow-2xl transform transition-transform duration-200"
                  style={{
                    transform: `translate(${parallaxX}px, ${parallaxY}px)`
                  }}
                >
                  <img
                    src={works[0].image_url}
                    alt="Featured Work"
                    className="w-full h-auto rounded-3xl"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-8">
                    <h3 className="text-3xl font-bold text-white mb-2">{works[0].title}</h3>
                    <p className="text-gray-200">{works[0].category}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <button
            onClick={() => scrollToSection('featured-slider')}
            className="text-white/60 hover:text-white transition-colors"
          >
            <ChevronRight className="w-8 h-8 transform rotate-90" />
          </button>
        </div>
      </section>

      <section id="featured-slider" className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl md:text-6xl font-bold text-center mb-16 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent">
            ผลงานเด่น
          </h2>

          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
              <p className="mt-4 text-gray-600">กำลังโหลด...</p>
            </div>
          ) : featuredWorks.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-600">ยังไม่มีผลงาน</p>
            </div>
          ) : (
            <div className="relative">
              <div
                className="relative bg-white rounded-3xl shadow-2xl overflow-hidden"
                onMouseEnter={() => setIsAutoPlaying(false)}
                onMouseLeave={() => setIsAutoPlaying(true)}
              >
                <div className="grid md:grid-cols-2">
                  <div className="aspect-[4/3] bg-gradient-to-br from-pink-100 to-purple-100 overflow-hidden relative">
                    {featuredWorks[currentSlide]?.image_url ? (
                      <img
                        src={featuredWorks[currentSlide].image_url}
                        alt={featuredWorks[currentSlide].title}
                        className="w-full h-full object-cover transition-all duration-700 ease-in-out"
                        style={{
                          filter: 'blur(0px)',
                          opacity: 1
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <span>ไม่มีรูปภาพ</span>
                      </div>
                    )}
                  </div>

                  <div className="p-12 flex flex-col justify-center">
                    <div className="flex items-center gap-3 mb-6">
                      <span className="px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-sm rounded-full font-medium">
                        {featuredWorks[currentSlide]?.category}
                      </span>
                      <span className={`px-3 py-1 text-sm rounded-full font-medium ${
                        featuredWorks[currentSlide]?.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : featuredWorks[currentSlide]?.status === 'in-progress'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {featuredWorks[currentSlide]?.status === 'completed' ? 'เสร็จสิ้น' :
                         featuredWorks[currentSlide]?.status === 'in-progress' ? 'กำลังดำเนินการ' : 'วางแผน'}
                      </span>
                    </div>

                    <h3 className="text-4xl font-bold mb-6 text-gray-800">
                      {featuredWorks[currentSlide]?.title}
                    </h3>

                    <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                      {featuredWorks[currentSlide]?.description || 'ไม่มีคำอธิบาย'}
                    </p>

                    <div className="flex gap-4">
                      <button
                        onClick={() => navigate(`/projects/${featuredWorks[currentSlide]?.id}`)}
                        className="px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
                      >
                        ดูรายละเอียด
                      </button>
                      {featuredWorks[currentSlide]?.external_link && (
                        <a
                          href={featuredWorks[currentSlide].external_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-8 py-4 bg-slate-100 text-gray-800 rounded-full font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center gap-2"
                        >
                          <ExternalLink size={20} />
                          ดูผลงาน
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white p-4 rounded-full shadow-xl hover:scale-110 transition-all duration-300"
              >
                <ChevronLeft size={24} className="text-gray-800" />
              </button>

              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white p-4 rounded-full shadow-xl hover:scale-110 transition-all duration-300"
              >
                <ChevronRight size={24} className="text-gray-800" />
              </button>

              <div className="flex justify-center gap-3 mt-8">
                {featuredWorks.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCurrentSlide(index);
                      setIsAutoPlaying(false);
                    }}
                    className={`transition-all duration-300 rounded-full ${
                      index === currentSlide
                        ? 'w-12 h-3 bg-gradient-to-r from-pink-500 to-purple-500'
                        : 'w-3 h-3 bg-gray-300 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="all-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-pink-50 via-orange-50 to-blue-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl md:text-6xl font-bold text-center mb-8 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent">
            ผลงานทั้งหมด
          </h2>

          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg scale-105'
                    : 'bg-white text-gray-700 hover:bg-gray-100 shadow'
                }`}
              >
                {category === 'all' ? 'ทั้งหมด' : category}
              </button>
            ))}
          </div>

          {filteredWorks.length === 0 ? (
            <div className="text-center py-20">
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-12 max-w-2xl mx-auto">
                <h3 className="text-2xl font-bold mb-4 text-gray-800">ยังไม่มีผลงาน</h3>
                <p className="text-gray-600 mb-8">
                  ขณะนี้ยังไม่มีผลงานในหมวดหมู่นี้
                </p>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredWorks.map((work) => (
                <div
                  key={work.id}
                  className="bg-white rounded-3xl shadow-xl overflow-hidden transform hover:scale-105 hover:shadow-2xl transition-all duration-500 group cursor-pointer"
                >
                  <div
                    onClick={() => navigate(`/projects/${work.id}`)}
                    className="aspect-video bg-gradient-to-br from-pink-200 to-purple-200 overflow-hidden"
                  >
                    {work.image_url ? (
                      <img
                        src={work.image_url}
                        alt={work.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <span>ไม่มีรูปภาพ</span>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-3 py-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs rounded-full font-medium">
                        {work.category}
                      </span>
                      <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                        work.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : work.status === 'in-progress'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {work.status === 'completed' ? 'เสร็จสิ้น' :
                         work.status === 'in-progress' ? 'กำลังดำเนินการ' : 'วางแผน'}
                      </span>
                    </div>
                    <h3
                      onClick={() => navigate(`/projects/${work.id}`)}
                      className="text-xl font-bold mb-2 text-gray-800 group-hover:text-pink-500 transition-colors"
                    >
                      {work.title}
                    </h3>
                    <p className="text-gray-600 text-sm line-clamp-2 mb-4">{work.description}</p>
                    {work.external_link && (
                      <a
                        href={work.external_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-2 text-sm text-pink-500 hover:text-pink-600 font-medium transition-colors"
                      >
                        <ExternalLink size={16} />
                        ดูผลงานภายนอก
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <img src={logo} alt="SkyKick Studio" className="h-16 w-auto mx-auto mb-6 opacity-80" />
          <p className="text-lg mb-4">SkyKick Studio – เกมเล็ก หัวใจใหญ่</p>
          <p className="text-gray-400">© 2025 SkyKick Studio – All rights reserved.</p>
        </div>
      </footer>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }

        .animate-slide-up {
          animation: slide-up 0.8s ease-out;
        }

        .delay-100 {
          animation-delay: 0.1s;
          opacity: 0;
          animation-fill-mode: forwards;
        }

        .delay-200 {
          animation-delay: 0.2s;
          opacity: 0;
          animation-fill-mode: forwards;
        }

        .delay-300 {
          animation-delay: 0.3s;
          opacity: 0;
          animation-fill-mode: forwards;
        }
      `}</style>
    </div>
  );
}

export default Works;
