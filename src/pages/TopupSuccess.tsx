import { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, ArrowRight, Home, AlertTriangle, Copy } from "lucide-react";
import { WalletBar } from "../components/WalletBar";

const safeParseUrl = (raw: string | null) => {
  if (!raw) return null;
  try {
    return new URL(raw);
  } catch {
    return null;
  }
};

export default function TopupSuccess() {
  const [searchParams] = useSearchParams();
  const [countdown, setCountdown] = useState(3);

  const returnUrlRaw = searchParams.get("returnUrl");
  const state = searchParams.get("state");
  const orderId = searchParams.get("orderId");
  const amount = searchParams.get("amount");
  const newBalance = searchParams.get("newBalance");

  const returnUrl = useMemo(() => safeParseUrl(returnUrlRaw), [returnUrlRaw]);

  const canRedirect = !!returnUrlRaw; // มีค่าก็แสดงปุ่มกลับเกม (fallback จะจัดการเอง)

  const handleRedirect = () => {
    if (!returnUrlRaw) return;

    // ✅ case 1: valid URL
    if (returnUrl) {
      returnUrl.searchParams.set("topup", "success");
      if (state) returnUrl.searchParams.set("state", state);
      if (orderId) returnUrl.searchParams.set("orderId", orderId);
      if (amount) returnUrl.searchParams.set("amount", amount);
      if (newBalance) returnUrl.searchParams.set("newBalance", newBalance);

      window.location.href = returnUrl.toString();
      return;
    }

    // ✅ case 2: invalid URL -> fallback แบบต่อ string
    const params = new URLSearchParams();
    params.set("topup", "success");
    if (state) params.set("state", state);
    if (orderId) params.set("orderId", orderId);
    if (amount) params.set("amount", amount);
    if (newBalance) params.set("newBalance", newBalance);

    const sep = returnUrlRaw.includes("?") ? "&" : "?";
    window.location.href = `${returnUrlRaw}${sep}${params.toString()}`;
  };

  useEffect(() => {
    if (!returnUrlRaw) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleRedirect();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [returnUrlRaw]);

  const copyReturnUrl = async () => {
    if (!returnUrlRaw) return;
    try {
      await navigator.clipboard.writeText(returnUrlRaw);
    } catch {}
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <WalletBar />

      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full"
        >
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 220 }}
              className="w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl"
            >
              <CheckCircle className="w-12 h-12 text-white" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="text-3xl font-bold text-white mb-3"
            >
              Top-up Successful!
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.32 }}
              className="text-slate-300 mb-5"
            >
              Your wallet has been credited with{" "}
              <span className="font-bold text-amber-400">
                {amount ? `${parseInt(amount, 10).toLocaleString()} coins` : "coins"}
              </span>
            </motion.p>

            {(orderId || newBalance) && (
              <div className="bg-white/5 rounded-lg p-3 mb-5 text-left">
                {orderId && (
                  <div className="mb-2">
                    <p className="text-slate-400 text-xs">Order ID</p>
                    <p className="text-white text-xs font-mono break-all">{orderId}</p>
                  </div>
                )}
                {newBalance && (
                  <div>
                    <p className="text-slate-400 text-xs">New Balance</p>
                    <p className="text-white font-semibold">{Number(newBalance).toLocaleString()}</p>
                  </div>
                )}
              </div>
            )}

            {/* ถ้า returnUrl มี แต่ parse ไม่ได้ -> เตือน + ให้ copy */}
            {returnUrlRaw && !returnUrl && (
              <div className="bg-amber-500/10 border border-amber-500/30 text-amber-200 rounded-xl p-4 mb-5 text-left">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 mt-0.5" />
                  <div>
                    <p className="font-semibold">Return URL อาจไม่ถูกต้อง</p>
                    <p className="text-xs text-amber-200/80 mt-1 break-all">{returnUrlRaw}</p>
                    <button
                      onClick={copyReturnUrl}
                      className="mt-2 inline-flex items-center gap-2 text-xs bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 px-3 py-1 rounded-lg"
                    >
                      <Copy className="w-4 h-4" /> Copy returnUrl
                    </button>
                  </div>
                </div>
              </div>
            )}

            {canRedirect ? (
              <div className="space-y-4">
                <p className="text-slate-300 text-sm">
                  Redirecting back to game in{" "}
                  <span className="font-bold text-blue-400">{countdown}</span> seconds...
                </p>

                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleRedirect}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition flex items-center justify-center gap-2"
                >
                  Return to Game Now
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </div>
            ) : (
              <div className="space-y-3">
                <Link to="/wallet">
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition flex items-center justify-center gap-2"
                  >
                    <Home className="w-5 h-5" />
                    Go to Wallet
                  </motion.button>
                </Link>

                <Link to="/shop/coins">
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    className="w-full bg-white/10 hover:bg-white/20 text-white font-medium py-3 px-6 rounded-xl transition"
                  >
                    Buy More Coins
                  </motion.button>
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
