import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Coins, Zap, Crown, Star, Diamond } from "lucide-react";
import { WalletBar } from "../components/WalletBar";
import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../lib/supabase";

type ToastType = "success" | "error" | "info";

interface CoinPackage {
  id: string;
  name: string;
  base_amount: number;
  bonus_amount: number;
  total_amount: number;
  price_usd: number;
  price_display: string;
  icon_type: string;
  gradient: string; // e.g. "from-amber-500 to-orange-500"
  badge_type: string | null;
  badge_text: string | null;
  display_order: number;
  is_active: boolean;
}

const corsSafeParseUrl = (raw: string) => {
  try {
    // ต้องเป็น URL เต็มเท่านั้น
    return new URL(raw);
  } catch {
    return null;
  }
};

const getIcon = (iconType: string) => {
  const cls = "w-8 h-8";
  switch (iconType) {
    case "coins":
      return <Coins className={cls} />;
    case "zap":
      return <Zap className={cls} />;
    case "crown":
      return <Crown className={cls} />;
    case "star":
      return <Star className={cls} />;
    case "diamond":
      return <Diamond className={cls} />;
    default:
      return <Coins className={cls} />;
  }
};

export default function ShopCoins() {
  const [searchParams] = useSearchParams();
  const { session } = useAuth();

  const returnUrlRaw = searchParams.get("returnUrl") || "";
  const state = searchParams.get("state") || "";
  const gameId = searchParams.get("gameId") || "";
  const packIdFromQuery = searchParams.get("packId") || "";

  const returnUrl = useMemo(() => corsSafeParseUrl(returnUrlRaw), [returnUrlRaw]);
  const hasReturn = !!returnUrlRaw;

  const [packages, setPackages] = useState<CoinPackage[]>([]);
  const [fetching, setFetching] = useState(true);
  const [purchasingId, setPurchasingId] = useState<string | null>(null);

  const [toast, setToast] = useState<{ msg: string; type: ToastType } | null>(null);
  const showToast = (msg: string, type: ToastType = "info") => {
    setToast({ msg, type });
    window.clearTimeout((showToast as any)._t);
    (showToast as any)._t = window.setTimeout(() => setToast(null), 3200);
  };

  // โหลดแพ็กเกจจาก DB
  useEffect(() => {
    let alive = true;

    const run = async () => {
      setFetching(true);
      try {
        const { data, error } = await supabase
          .from("coin_packages")
          .select("*")
          .eq("is_active", true)
          .order("display_order", { ascending: true });

        if (error) throw error;
        if (!alive) return;

        setPackages(data ?? []);
      } catch (e: any) {
        console.error("fetchPackages:", e);
        showToast("โหลดแพ็กเกจไม่สำเร็จ", "error");
      } finally {
        if (alive) setFetching(false);
      }
    };

    run();
    return () => {
      alive = false;
    };
  }, []);

  // auto scroll ไป pack ที่ส่งมาจาก query (optional)
  useEffect(() => {
    if (!packIdFromQuery) return;
    const el = document.getElementById(`pack-${packIdFromQuery}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [packIdFromQuery, packages.length]);

  const redirectBackToGame = (extra?: Record<string, string>) => {
    if (!returnUrlRaw) {
      showToast("ไม่พบ returnUrl กลับเข้าเกม", "error");
      return;
    }

    // ถ้าเป็น URL เต็มที่ parse ได้ → ใช้แบบปลอดภัย
    if (returnUrl) {
      returnUrl.searchParams.set("topup", "success");
      if (state) returnUrl.searchParams.set("state", state);
      if (extra) {
        Object.entries(extra).forEach(([k, v]) => returnUrl.searchParams.set(k, v));
      }
      window.location.href = returnUrl.toString();
      return;
    }

    // fallback ถ้า returnUrl เป็น string แปลก ๆ
    const params = new URLSearchParams();
    params.set("topup", "success");
    if (state) params.set("state", state);
    if (extra) Object.entries(extra).forEach(([k, v]) => params.set(k, v));

    window.location.href = `${returnUrlRaw}${returnUrlRaw.includes("?") ? "&" : "?"}${params.toString()}`;
  };

  const handlePurchase = async (pkg: CoinPackage) => {
    if (!session?.access_token) {
      showToast("กรุณาเข้าสู่ระบบก่อนทำรายการ", "error");
      return;
    }

    setPurchasingId(pkg.id);

    try {
      const refId = `topup_test_${crypto.randomUUID()}`;

      // เรียก edge function ด้วย fetch แบบที่คุณใช้ได้อยู่ (ชัวร์เรื่อง headers)
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/wallet_add_test`;
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: pkg.total_amount,
          ref_id: refId,
          reason: "topup_test",
          game_id: gameId || null,
        }),
      });

      const result = await res.json().catch(() => ({}));

      // ✅ ห้ามเช็คแค่ res.ok — ต้องดู success จริง
      if (!res.ok || !result?.success) {
        const msg =
          result?.details ||
          result?.error ||
          `เติมไม่สำเร็จ (HTTP ${res.status})`;
        throw new Error(msg);
      }

      // อัปเดต wallet bar บน Hub
      window.dispatchEvent(new CustomEvent("wallet-updated"));

      // ถ้ามี returnUrl → กลับเข้าเกมทันที
      if (hasReturn) {
        redirectBackToGame({
          orderId: refId,
          newBalance: String(result?.new_balance ?? ""),
        });
        return;
      }

      // ไม่มี returnUrl → แค่แจ้งสำเร็จ
      showToast("เติมเหรียญสำเร็จ!", "success");
    } catch (e: any) {
      console.error("purchase error:", e);
      showToast(e?.message || "เกิดข้อผิดพลาดในการเติมเหรียญ", "error");
    } finally {
      setPurchasingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950">
      <WalletBar />

      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Top header */}
        <div className="flex items-center justify-between gap-3 mb-8">
          <div className="flex items-center gap-3">
            {hasReturn ? (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => (window.location.href = returnUrlRaw)}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white px-4 py-2"
              >
                <ArrowLeft className="w-4 h-4" />
                กลับไปเกม
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => window.history.back()}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white px-4 py-2"
              >
                <ArrowLeft className="w-4 h-4" />
                กลับ
              </motion.button>
            )}

            <div>
              <div className="text-white text-2xl font-bold">ร้านค้า</div>
              <div className="text-slate-300 text-sm">
                เลือกแพ็กเกจเหรียญ / เพชรที่ต้องการ
              </div>
            </div>
          </div>

          {gameId ? (
            <div className="hidden md:block text-right">
              <div className="text-slate-400 text-xs">กำลังเติมให้เกม</div>
              <div className="text-white font-semibold">{gameId}</div>
            </div>
          ) : null}
        </div>

        {/* Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 to-yellow-500/10 border border-amber-500/25 p-5 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center">
              <Coins className="w-5 h-5 text-amber-300" />
            </div>
            <div className="text-white">
              <div className="font-semibold">ข้อเสนอพิเศษ!</div>
              <div className="text-slate-300 text-sm">
                ระบบนี้เป็นโหมดทดสอบ (Topup Test) — ซื้อแล้วจะเพิ่มเครดิตใน Wallet
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {fetching ? (
          <div className="text-center text-white/80 py-16">Loading packages...</div>
        ) : packages.length === 0 ? (
          <div className="text-center text-white/80 py-16">
            ไม่พบแพ็กเกจ (coin_packages ว่าง หรือ is_active=false)
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {packages.map((pkg) => {
              const isHot = !!pkg.badge_text;
              const isLoading = purchasingId === pkg.id;

              return (
                <motion.div
                  key={pkg.id}
                  id={`pack-${pkg.id}`}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative"
                >
                  {isHot ? (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                      <div className="px-4 py-1 rounded-full text-xs font-bold text-white shadow-lg
                        bg-gradient-to-r from-amber-500 to-orange-500">
                        ★ {pkg.badge_text}
                      </div>
                    </div>
                  ) : null}

                  <div
                    className={[
                      "rounded-2xl p-5 bg-white/7 backdrop-blur border shadow-2xl",
                      isHot ? "border-amber-500/35" : "border-white/12",
                      "hover:scale-[1.02] transition-transform",
                    ].join(" ")}
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center text-white shadow-lg border border-white/10 bg-gradient-to-r ${pkg.gradient}`}
                    >
                      {getIcon(pkg.icon_type)}
                    </div>

                    <div className="text-center">
                      {/* Title */}
                      <div className="text-white font-semibold text-lg mb-1">
                        {pkg.name}
                      </div>

                      {/* Amount */}
                      {pkg.bonus_amount > 0 ? (
                        <>
                          <div className="text-white text-3xl font-extrabold leading-tight">
                            {pkg.base_amount.toLocaleString()}
                            <span className="text-emerald-400">
                              +{pkg.bonus_amount.toLocaleString()}
                            </span>
                          </div>
                          <div className="text-slate-400 text-xs mt-1">
                            = {pkg.total_amount.toLocaleString()} Coins
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-white text-3xl font-extrabold leading-tight">
                            {pkg.total_amount.toLocaleString()}
                          </div>
                          <div className="text-slate-300 text-xs mt-1">Coins</div>
                        </>
                      )}

                      {/* Price */}
                      <div className="text-white text-2xl font-bold mt-4 mb-4">
                        {pkg.price_display}
                      </div>

                      {/* Button */}
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handlePurchase(pkg)}
                        disabled={!!purchasingId}
                        className={`w-full py-3 rounded-xl font-bold text-white shadow-lg
                          bg-gradient-to-r ${pkg.gradient}
                          disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {isLoading ? "Processing..." : "Purchase"}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Footer hint */}
        {hasReturn ? (
          <div className="mt-8 text-center text-slate-400 text-sm">
            ซื้อสำเร็จแล้วจะถูกพากลับไปเกมอัตโนมัติ
          </div>
        ) : null}
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast ? (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <div
              className={[
                "px-5 py-4 rounded-xl shadow-2xl border flex items-center gap-3",
                toast.type === "success"
                  ? "bg-emerald-500 border-emerald-300/30"
                  : toast.type === "error"
                  ? "bg-red-500 border-red-300/30"
                  : "bg-slate-800 border-white/10",
                "text-white",
              ].join(" ")}
            >
              <Coins className="w-5 h-5" />
              <div className="font-medium">{toast.msg}</div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
