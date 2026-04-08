import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, X } from 'lucide-react';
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
}

function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [heroExpanded, setHeroExpanded] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState('');
  const heroRef = useRef<HTMLDivElement>(null);
  const heroImageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (id) {
      fetchProject();
    }
  }, [id]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!heroExpanded || !heroImageRef.current) return;

      const hero = heroRef.current;
      if (!hero) return;

      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      const moveX = (x - 0.5) * 20;
      const moveY = (y - 0.5) * 20;

      heroImageRef.current.style.transform = `translate(${moveX}px, ${moveY}px) scale(1.05)`;
    };

    const handleMouseLeave = () => {
      if (heroImageRef.current) {
        heroImageRef.current.style.transform = 'translate(0, 0) scale(1)';
      }
    };

    const hero = heroRef.current;
    if (hero && window.innerWidth > 768) {
      hero.addEventListener('mousemove', handleMouseMove);
      hero.addEventListener('mouseleave', handleMouseLeave);

      return () => {
        hero.removeEventListener('mousemove', handleMouseMove);
        hero.removeEventListener('mouseleave', handleMouseLeave);
      };
    }
  }, [heroExpanded]);

  const fetchProject = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      setProject(data);
    } catch (error) {
      console.error('Error fetching project:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleHeroClick = () => {
    if (window.innerWidth <= 768) {
      setHeroExpanded(!heroExpanded);
    }
  };

  const openLightbox = (image: string) => {
    setLightboxImage(image);
    setLightboxOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-blue-50 flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">ไม่พบโปรเจกต์</h2>
          <button
            onClick={() => navigate('/projects')}
            className="px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full"
          >
            กลับหน้าโปรเจกต์
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-blue-50">
      <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-md shadow-lg z-40 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/')}>
              <img src={logo} alt="SkyKick Studio" className="h-12 w-auto" />
            </div>
            <button
              onClick={() => navigate('/projects')}
              className="flex items-center gap-2 text-gray-600 hover:text-pink-500 transition-colors font-medium"
            >
              <ArrowLeft size={20} />
              <span>กลับหน้าโปรเจกต์</span>
            </button>
          </div>
        </div>
      </nav>

      <div
        ref={heroRef}
        className="relative mt-20 overflow-hidden transition-all duration-700 ease-out cursor-pointer"
        style={{
          height: heroExpanded ? '80vh' : '45vh',
        }}
        onMouseEnter={() => window.innerWidth > 768 && setHeroExpanded(true)}
        onMouseLeave={() => window.innerWidth > 768 && setHeroExpanded(false)}
        onClick={handleHeroClick}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-pink-200 to-purple-200">
          <img
            ref={heroImageRef}
            src={project.image_url}
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-200 ease-out"
            style={{ willChange: 'transform' }}
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent transition-opacity duration-700"
          style={{ opacity: heroExpanded ? 0.3 : 0.6 }}
        />
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <span className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium">
                {project.category}
              </span>
              <span className={`px-4 py-2 backdrop-blur-sm rounded-full text-sm font-medium ${
                project.status === 'completed'
                  ? 'bg-green-500/30'
                  : project.status === 'in-progress'
                  ? 'bg-yellow-500/30'
                  : 'bg-gray-500/30'
              }`}>
                {project.status === 'completed' ? 'เสร็จสิ้น' :
                 project.status === 'in-progress' ? 'กำลังดำเนินการ' : 'วางแผน'}
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-4">{project.title}</h1>
            <p className="text-xl md:text-2xl text-white/90 max-w-3xl">
              {project.description}
            </p>
          </div>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-8 md:p-12">
          <div className="prose prose-lg max-w-none">
            <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
              รายละเอียดโปรเจกต์
            </h2>
            <p className="text-gray-700 leading-relaxed text-lg">
              {project.description}
            </p>
          </div>

          {project.gallery_images && project.gallery_images.length > 0 && (
            <div className="mt-12">
              <h3 className="text-2xl font-bold mb-6 text-gray-800">แกลเลอรี่</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {project.gallery_images.map((image, idx) => (
                  <div
                    key={idx}
                    className="aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-pink-100 to-purple-100 cursor-pointer group"
                    onClick={() => openLightbox(image)}
                  >
                    <img
                      src={image}
                      alt={`Gallery ${idx + 1}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {lightboxOpen && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            className="absolute top-4 right-4 text-white hover:text-pink-500 transition-colors"
            onClick={() => setLightboxOpen(false)}
          >
            <X size={32} />
          </button>
          <img
            src={lightboxImage}
            alt="Lightbox"
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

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

export default ProjectDetail;
