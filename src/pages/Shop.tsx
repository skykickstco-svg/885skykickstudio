import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Coins, ShoppingBag, Sparkles, ExternalLink } from 'lucide-react';

const gameBanner =
  'https://raw.githubusercontent.com/sopwerdream/data-Studio-Game-/refs/heads/main/1024x500.jpg';

const shopItems = [
  {
    id: 1,
    title: 'Starter Pack',
    description: 'ไอเท็มเริ่มต้นสำหรับผู้เล่นใหม่',
    price: 100,
    badge: 'Popular',
  },
  {
    id: 2,
    title: 'Rare Skin',
    description: 'สกินพิเศษสำหรับตัวละคร',
    price: 300,
    badge: 'Premium',
  },
];

export default function Shop() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50 relative overflow-hidden">
      {/* background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 h-72 w-72 rounded-full bg-pink-200/30 blur-3xl animate-pulse" />
        <div className="absolute bottom-10 right-10 h-80 w-80 rounded-full bg-orange-200/30 blur-3xl animate-pulse" />
        <div className="absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-200/20 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* top bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-gray-700 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 w-fit"
          >
            <ArrowLeft size={18} />
            ย้อนกลับ
          </button>

          <Link
            to="/shop/coins"
            className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-gradient-to-r from-orange-500 to-pink-500 text-white font-semibold shadow-lg hover:shadow-2xl hover:scale-105 hover:-translate-y-1 transition-all duration-300 w-fit"
          >
            <Coins size={20} />
            เติมเหรียญ (Top up Coins)
          </Link>
        </div>

        {/* heading */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-100 text-pink-600 font-semibold mb-4">
            <ShoppingBag size={18} />
            SkyKick Shop
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 mb-3">
            Shop
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl">
            ซื้อไอเท็มและคอนเทนต์ภายในเกม พร้อมเชื่อมต่อกับระบบ Coin ของ SkyKick
          </p>
        </div>

        {/* main layout */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* left banner */}
          <div className="xl:col-span-5">
            <div className="group relative overflow-hidden rounded-3xl bg-white/80 backdrop-blur-sm shadow-xl border border-white/70">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 via-transparent to-orange-500/10" />

              <div className="relative p-5">
                <div className="overflow-hidden rounded-2xl">
                  <img
                    src={gameBanner}
                    alt="Meaw Meaw Match-3"
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>

                <div className="pt-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-100 text-pink-600 text-sm font-semibold mb-3">
                    <Sparkles size={16} />
                    Featured Game
                  </div>

                  <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3">
                    Meaw Meaw Match-3
                  </h2>

                  <p className="text-gray-600 leading-relaxed mb-6">
                    เกม Match-3 สุดน่ารักของ SkyKick Studio เล่นฟรี สนุกง่าย และมีไอเท็มให้สะสมเพิ่มความสนุกในเกม
                  </p>

                  <a
                    href="https://play.google.com/store/apps/details?id=com.skykick.meawmeaw"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold shadow-lg hover:shadow-2xl hover:scale-105 hover:-translate-y-1 transition-all duration-300"
                  >
                    <ExternalLink size={18} />
                    ดาวน์โหลดบน Google Play
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* right shop */}
          <div className="xl:col-span-7">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {shopItems.map((item, index) => (
                <div
                  key={item.id}
                  className="group relative overflow-hidden rounded-3xl bg-white/85 backdrop-blur-sm border border-white/80 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-500"
                  style={{
                    animation: `slideUp 0.6s ease-out ${index * 0.15}s both`,
                  }}
                >
                  {/* animated glow */}
                  <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-pink-300/20 blur-3xl group-hover:bg-pink-400/30 transition-all duration-500" />
                  <div className="absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-orange-300/20 blur-3xl group-hover:bg-orange-400/30 transition-all duration-500" />

                  <div className="relative p-6">
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">
                          {item.title}
                        </h3>
                        <p className="text-gray-600">
                          {item.description}
                        </p>
                      </div>

                      <span className="px-3 py-1 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs font-bold shadow-md">
                        {item.badge}
                      </span>
                    </div>

                    <div className="mb-6">
                      <div className="inline-flex items-center gap-2 text-yellow-600 font-bold text-2xl">
                        <Coins size={22} />
                        {item.price} Coins
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button className="px-6 py-3 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold shadow-lg hover:shadow-2xl hover:scale-105 hover:-translate-y-1 transition-all duration-300">
                        Buy
                      </button>

                      <Link
                        to="/shop/coins"
                        className="px-6 py-3 rounded-full bg-white text-pink-600 border border-pink-200 font-semibold shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300"
                      >
                        เติมเหรียญก่อน
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* extra callout */}
            <div className="mt-8 rounded-3xl bg-gradient-to-r from-pink-500 via-orange-500 to-pink-500 p-[1px] shadow-xl">
              <div className="rounded-3xl bg-white/95 backdrop-blur-sm px-6 py-5">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-1">
                      ต้องการเหรียญเพิ่ม?
                    </h3>
                    <p className="text-gray-600">
                      เติม Coin เพื่อซื้อไอเท็ม สกิน และคอนเทนต์พิเศษในเกมของคุณ
                    </p>
                  </div>

                  <Link
                    to="/shop/coins"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-orange-500 to-pink-500 text-white font-semibold shadow-lg hover:shadow-2xl hover:scale-105 hover:-translate-y-1 transition-all duration-300"
                  >
                    <Coins size={18} />
                    Top up Coins
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}