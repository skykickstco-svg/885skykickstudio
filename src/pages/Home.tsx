import { useState, useEffect } from 'react';
import { Menu, X, Facebook, Youtube, Twitter, Mail, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ImageCarousel from '../components/ImageCarousel';
import { supabase } from '../lib/supabase';

const logo = 'https://raw.githubusercontent.com/sopwerdream/data-Studio-Game-/refs/heads/main/SKYKICK_LOGO_2.png';
const gameHeader = 'https://raw.githubusercontent.com/sopwerdream/data-Studio-Game-/refs/heads/main/1024x500.jpg';
const gameCat1 = 'https://raw.githubusercontent.com/sopwerdream/data-Studio-Game-/refs/heads/main/10N_P1.jpg';
const gameCat2 = 'https://raw.githubusercontent.com/sopwerdream/data-Studio-Game-/refs/heads/main/10N_P2.jpg';
const eChaeImg = 'https://raw.githubusercontent.com/sopwerdream/data-Studio-Game-/refs/heads/main/E-CHAE.png';
const autImg = 'https://raw.githubusercontent.com/sopwerdream/data-Studio-Game-/refs/heads/main/AUT.png';
const phaoImg = 'https://raw.githubusercontent.com/sopwerdream/data-Studio-Game-/refs/heads/main/Phao.png';
const cloudImg = 'https://raw.githubusercontent.com/sopwerdream/data-Studio-Game-/refs/heads/main/cloud_1.png';
const ufoImg = 'https://raw.githubusercontent.com/sopwerdream/data-Studio-Game-/refs/heads/main/ufo_1.png';

interface HomeSettings {
  [key: string]: {
    [key: string]: string;
  };
}

function Home() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [showUfo, setShowUfo] = useState(false);
  const [settings, setSettings] = useState<HomeSettings>({});
  const [loadingSettings, setLoadingSettings] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('home_settings')
        .select('*');

      if (error) throw error;

      const grouped: HomeSettings = {};
      data?.forEach(setting => {
        if (!grouped[setting.section]) {
          grouped[setting.section] = {};
        }
        grouped[setting.section][setting.key] = setting.value;
      });

      setSettings(grouped);
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoadingSettings(false);
    }
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.scroll-fade-in').forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const ufoInterval = setInterval(() => {
      if (Math.random() > 0.5) {
        setShowUfo(true);
        setTimeout(() => setShowUfo(false), 3000);
      }
    }, Math.random() * 15000 + 15000);

    return () => clearInterval(ufoInterval);
  }, []);

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    setIsMenuOpen(false);
    const element = document.getElementById(sectionId);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNavigation = (item: { id: string; label: string; isExternal?: boolean; path?: string }) => {
    if (item.isExternal) {
      navigate(item.path || '/projects');
    } else {
      scrollToSection(item.id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('ขอบคุณที่ติดต่อเรา! เราจะติดต่อกลับโดยเร็วที่สุด');
    setFormData({ name: '', email: '', message: '' });
  };

  const menuItems = [
    { id: 'home', label: 'หน้าแรก' },
    { id: 'projects', label: 'โปรเจค', isExternal: true },
    { id: 'works', label: 'ผลงานของเรา', isExternal: true, path: '/works' },
    { id: 'shop', label: 'Shop', isExternal: true, path: '/shop' },
    { id: 'about', label: 'เกี่ยวกับเรา' },
    { id: 'team', label: 'ทีมงาน' },
    { id: 'contact', label: 'ติดต่อเรา' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-blue-50 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {[...Array(8)].map((_, i) => (
          <img
            key={i}
            src={cloudImg}
            alt="cloud"
            className="absolute opacity-60"
            style={{
              width: `${Math.random() * 150 + 80}px`,
              left: `${Math.random() * 100}%`,
              bottom: `-10%`,
              animation: `floatUp ${Math.random() * 20 + 25}s linear infinite`,
              animationDelay: `${Math.random() * 10}s`
            }}
          />
        ))}
      </div>

      {showUfo && (
        <img
          src={ufoImg}
          alt="ufo"
          className="fixed top-1/3 z-10 pointer-events-none"
          style={{
            width: '120px',
            animation: 'flyUfo 3s linear'
          }}
        />
      )}

      <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-md shadow-lg z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => scrollToSection('home')}>
              <img src={logo} alt="SkyKick Studio" className="h-12 w-auto" />
            </div>

            <div className="hidden md:flex space-x-8">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item)}
                  className={`font-medium transition-all duration-300 hover:text-pink-500 hover:scale-110 ${
                    activeSection === item.id ? 'text-pink-500 font-bold' : 'text-gray-700'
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
                  onClick={() => handleNavigation(item)}
                  className={`block w-full text-left px-4 py-3 rounded-lg transition-all duration-300 ${
                    activeSection === item.id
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

      <section id="home" className="pt-32 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-fade-in">
            <img src={logo} alt="SkyKick Studio" className="h-40 w-auto mx-auto mb-8 drop-shadow-2xl animate-bounce-subtle" />
            <p className="text-2xl md:text-3xl text-gray-700 mb-10 font-normal leading-relaxed max-w-4xl mx-auto">
              {loadingSettings ? 'กำลังโหลด...' : (settings.header?.subtitle || 'พวกเรามุ่งมั่นที่จะสร้างสรรค์เกมที่ดี และเข้าถึงทุกคนได้ ปล่อยจินตนาการให้โลดแล่นไปกับเรา')}
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <button
                onClick={() => scrollToSection('games')}
                className="px-10 py-5 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full font-semibold text-lg shadow-xl hover:shadow-2xl hover:from-pink-600 hover:to-purple-600 transform hover:scale-110 hover:-translate-y-1 transition-all duration-300"
              >
                ดูผลงานเกมของเรา
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="px-10 py-5 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-full font-semibold text-lg shadow-xl hover:shadow-2xl hover:from-orange-600 hover:to-pink-600 transform hover:scale-110 hover:-translate-y-1 transition-all duration-300"
              >
                ติดต่อเรา
              </button>
            </div>
          </div>

          <div className="mt-20 scroll-fade-in">
            <ImageCarousel
              images={[gameHeader, gameCat1, gameCat2]}
              autoPlayInterval={4500}
            />
          </div>
        </div>
      </section>

      <section id="about" className="py-24 px-4 sm:px-6 lg:px-8 bg-white/60 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl md:text-6xl font-bold text-center mb-16 bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent scroll-fade-in">
            เกี่ยวกับเรา
          </h2>
          <div className="grid md:grid-cols-2 gap-16 items-center scroll-fade-in">
            <div>
              <img src={logo} alt="SkyKick Studio" className="w-full max-w-md mx-auto drop-shadow-2xl" />
            </div>
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-pink-500 to-purple-500 rounded-3xl p-10 text-white shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-500">
                <h3 className="text-3xl font-bold mb-6">{settings.about?.vision_title || 'วิสัยทัศน์'}</h3>
                <p className="text-lg leading-relaxed">{settings.about?.vision_text || 'เราก่อตั้ง Skykick Studio โดยมีความเชื่อมั่น...'}</p>
              </div>
              <div className="bg-gradient-to-r from-orange-500 to-pink-500 rounded-3xl p-10 text-white shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-500">
                <h3 className="text-3xl font-bold mb-6">{settings.about?.mission_title || 'พันธกิจ'}</h3>
                <p className="text-lg leading-relaxed">{settings.about?.mission_text || 'Welcome to our company...'}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="games" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl md:text-6xl font-bold text-center mb-16 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent scroll-fade-in">
            ผลงานเกม
          </h2>
          <div className="bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 rounded-3xl shadow-2xl p-10 md:p-16 scroll-fade-in">
            <div className="text-center mb-12">
              <img src={gameHeader} alt="Meaw Meaw Match-3" className="w-full max-w-3xl mx-auto rounded-2xl shadow-xl mb-6" />
              <h3 className="text-4xl md:text-5xl font-bold mb-6 text-gray-800">Meaw Meaw Match-3</h3>
              <p className="text-xl md:text-2xl text-gray-700 mb-10 max-w-2xl mx-auto leading-relaxed">
                เกมแนว Match-3 สุดน่ารักที่เต็มไปด้วยแมวเหมียวหลากอารมณ์<br />
                เล่นง่าย สนุกได้ทุกวัย
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden transform hover:scale-105 hover:shadow-2xl transition-all duration-500">
                <img src={gameCat1} alt="Game Screenshot" className="w-full" />
              </div>
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden transform hover:scale-105 hover:shadow-2xl transition-all duration-500">
                <img src={gameCat2} alt="Game Screenshot" className="w-full" />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <a
                href="https://play.google.com/store/apps/details?id=com.skykick.meawmeaw"
                target="_blank"
                rel="noopener noreferrer"
                className="group"
              >
                <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-2xl shadow-xl p-6 transform hover:scale-110 hover:-translate-y-1 transition-all duration-500 hover:shadow-2xl">
                  <div className="flex items-center gap-4">
                    <div className="bg-white rounded-xl p-3">
                      <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none">
                        <path d="M3 20.5V3.5C3 2.91 3.34 2.39 3.84 2.15L13.69 12L3.84 21.85C3.34 21.6 3 21.09 3 20.5Z" fill="#00D7FF"/>
                        <path d="M16.81 15.12L6.05 21.34L14.54 12.85L16.81 15.12Z" fill="#FFCE00"/>
                        <path d="M20.16 10.81C20.5 11.08 20.75 11.5 20.75 12C20.75 12.5 20.53 12.9 20.16 13.19L17.89 14.5L15.45 12.08L17.89 9.5L20.16 10.81Z" fill="#FF3A44"/>
                        <path d="M6.05 2.66L16.81 8.88L14.54 11.15L6.05 2.66Z" fill="#00F076"/>
                      </svg>
                    </div>
                    <div className="text-left">
                      <div className="text-xs text-green-100 uppercase tracking-wide">ดาวน์โหลดได้ที่</div>
                      <div className="text-2xl font-bold text-white">Google Play</div>
                    </div>
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="animation" className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-purple-900 via-blue-900 to-purple-900 text-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl md:text-6xl font-bold text-center mb-16 scroll-fade-in">
            ผลงานอนิเมชัน
          </h2>
          <div className="max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl p-10 mb-10 scroll-fade-in hover:bg-white/15 transition-all duration-500">
              <p className="text-xl text-center mb-8">
                ติดตามผลงาน Motion Graphic และ 3D Character Animation ของเราได้ที่
              </p>
              <a
                href="https://www.youtube.com/watch?v=0REDzC8sAZ8&list=PLwxXUzokLxaAmTix4smHBwdfEuHzgv_32"
                target="_blank"
                rel="noopener noreferrer"
                className="block relative aspect-video bg-black rounded-2xl shadow-xl overflow-hidden group cursor-pointer"
              >
                <img
                  src="https://img.youtube.com/vi/0REDzC8sAZ8/maxresdefault.jpg"
                  alt="SkyKick Studio Animation Reel"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
                  <div className="bg-red-600 rounded-full p-6 group-hover:scale-110 transition-transform duration-300 shadow-2xl">
                    <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                  <p className="text-white text-lg font-semibold">คลิกเพื่อดูวิดีโอบน YouTube</p>
                </div>
              </a>
            </div>
            <div className="text-center">
              <a
                href="https://www.youtube.com/@skykickstudio"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-10 py-5 bg-red-600 text-white rounded-full font-semibold text-lg shadow-xl hover:shadow-2xl hover:bg-red-700 transform hover:scale-110 hover:-translate-y-1 transition-all duration-500"
              >
                <Youtube size={24} />
                ดูช่อง YouTube ของเรา
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="team" className="py-24 px-4 sm:px-6 lg:px-8 bg-white/60 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl md:text-6xl font-bold text-center mb-16 bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent scroll-fade-in">
            ทีมงาน
          </h2>
          <div className="grid md:grid-cols-3 gap-10 mb-16 scroll-fade-in">
            {[
              { name: 'PhruetanGkul Supanmanee', nickname: '( AUT )', role: 'Business & Marketing', color: 'from-pink-400 to-orange-400', img: autImg },
              { name: 'PERMPOOL SAITONG', nickname: '(E-CHAE)', role: 'Video & Animation', color: 'from-purple-400 to-pink-400', img: eChaeImg },
              { name: '', nickname: '( Phao )', role: 'IT & Programming', color: 'from-gray-800 to-black', img: phaoImg }
            ].map((member, index) => (
              <div key={index} className="bg-white rounded-3xl shadow-xl overflow-hidden transform hover:scale-105 hover:shadow-2xl transition-all duration-500">
                <div className={`bg-gradient-to-br ${member.color} p-10 flex justify-center`}>
                  <img src={member.img} alt={member.nickname} className="w-40 h-40 rounded-full shadow-xl object-cover" />
                </div>
                <div className="p-8 text-center">
                  {member.name && <h3 className="text-xl font-bold mb-1">{member.name}</h3>}
                  <p className="text-lg font-semibold text-gray-800 mb-2">{member.nickname}</p>
                  <p className="text-gray-600">{member.role}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-gradient-to-r from-pink-500 via-orange-500 to-purple-500 rounded-3xl shadow-2xl p-12 text-white text-center scroll-fade-in hover:shadow-3xl transform hover:scale-105 transition-all duration-500">
            <h3 className="text-3xl md:text-4xl font-bold mb-8 leading-relaxed">
              {settings.team?.recruitment_text || 'เรากำลังมองหาผู้สนับสนุนและผู้ร่วมลงทุนเพื่อพัฒนาโปรเจคเกมและบริษัทเราต่อไป'}
            </h3>
            <button
              onClick={() => scrollToSection('contact')}
              className="px-10 py-5 bg-white text-purple-600 rounded-full font-semibold text-lg shadow-xl hover:shadow-2xl transform hover:scale-110 hover:-translate-y-1 transition-all duration-500"
            >
              ร่วมสนับสนุนเรา
            </button>
          </div>
        </div>
      </section>

      <section id="contact" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl md:text-6xl font-bold text-center mb-16 bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent scroll-fade-in">
            ติดต่อเรา
          </h2>
          <div className="grid md:grid-cols-2 gap-12 scroll-fade-in">
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-10 hover:shadow-2xl transition-all duration-500">
              <h3 className="text-3xl font-bold mb-8">ส่งข้อความถึงเรา</h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-gray-700 font-semibold mb-3 text-lg">ชื่อ</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-5 py-4 rounded-xl border-2 border-gray-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 focus:outline-none transition-all duration-300"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-3 text-lg">อีเมล</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-5 py-4 rounded-xl border-2 border-gray-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 focus:outline-none transition-all duration-300"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-3 text-lg">ข้อความ</label>
                  <textarea
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-5 py-4 rounded-xl border-2 border-gray-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 focus:outline-none transition-all duration-300 resize-none"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="w-full px-10 py-5 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full font-semibold text-lg shadow-xl hover:shadow-2xl hover:from-pink-600 hover:to-purple-600 transform hover:scale-105 hover:-translate-y-1 transition-all duration-500 flex items-center justify-center gap-3"
                >
                  <Send size={20} />
                  ส่งข้อความ
                </button>
              </form>
            </div>
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-pink-100 to-purple-100 rounded-3xl shadow-xl p-10 hover:shadow-2xl transition-all duration-500">
                <h3 className="text-3xl font-bold mb-8">ติดตามเราได้ที่</h3>
                <div className="space-y-5">
                  {settings.contact?.facebook && (
                    <a
                      href={settings.contact.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 p-5 bg-white rounded-xl shadow-md hover:shadow-xl transform hover:scale-105 hover:-translate-y-1 transition-all duration-500"
                    >
                      <div className="p-3 bg-blue-600 rounded-full">
                        <Facebook size={24} className="text-white" />
                      </div>
                      <span className="font-bold text-lg">Facebook</span>
                    </a>
                  )}
                  {settings.contact?.youtube && (
                    <a
                      href={settings.contact.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 p-5 bg-white rounded-xl shadow-md hover:shadow-xl transform hover:scale-105 hover:-translate-y-1 transition-all duration-500"
                    >
                      <div className="p-3 bg-red-600 rounded-full">
                        <Youtube size={24} className="text-white" />
                      </div>
                      <span className="font-bold text-lg">YouTube</span>
                    </a>
                  )}
                  {settings.contact?.twitter && (
                    <a
                      href={settings.contact.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 p-5 bg-white rounded-xl shadow-md hover:shadow-xl transform hover:scale-105 hover:-translate-y-1 transition-all duration-500"
                    >
                      <div className="p-3 bg-black rounded-full">
                        <Twitter size={24} className="text-white" />
                      </div>
                      <span className="font-bold text-lg">X (Twitter)</span>
                    </a>
                  )}
                </div>
              </div>
              <div className="bg-gradient-to-br from-orange-100 to-pink-100 rounded-3xl shadow-xl p-10 text-center hover:shadow-2xl transition-all duration-500">
                <Mail size={48} className="mx-auto mb-4 text-blue-600" />
                <h3 className="text-xl font-bold mb-2">ติดต่อทางอีเมล</h3>
                <p className="text-gray-700">{settings.contact?.email || 'skykick.st.co@gmail.com'}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <img src={logo} alt="SkyKick Studio" className="h-16 w-auto mx-auto mb-6 opacity-80" />
          <p className="text-lg mb-4">SkyKick Studio – เกมเล็ก หัวใจใหญ่</p>
          <p className="text-gray-400">© 2025 SkyKick Studio – All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
