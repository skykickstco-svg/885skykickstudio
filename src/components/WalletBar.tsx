import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Coins, ShoppingBag, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function WalletBar() {
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const { user, signOut } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!user) return;

    fetchBalance();

    // Listen for custom wallet-updated event
    const handleWalletUpdate = () => {
      fetchBalance();
    };
    window.addEventListener('wallet-updated', handleWalletUpdate);

    const channel = supabase
      .channel('wallet-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'wallets',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.new && 'balance' in payload.new) {
            setBalance(payload.new.balance as number);
          }
        }
      )
      .subscribe();

    return () => {
      window.removeEventListener('wallet-updated', handleWalletUpdate);
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchBalance = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('wallets')
      .select('balance')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching balance:', error);
    } else if (data) {
      setBalance(data.balance);
    } else {
      setBalance(0);
    }

    setLoading(false);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <Link to="/wallet" className="flex items-center gap-2 hover:opacity-80 transition">
            <h1 className="text-2xl font-bold text-white">SkyKick Hub</h1>
          </Link>

          <div className="flex items-center gap-4">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 rounded-full shadow-lg"
            >
              <Coins className="w-5 h-5 text-white" />
              <span className="font-bold text-white">
                {loading ? '...' : balance.toLocaleString()}
              </span>
            </motion.div>

            {location.pathname !== '/shop/coins' && (
              <Link to="/shop/coins">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-full text-white font-medium shadow-lg transition"
                >
                  <ShoppingBag className="w-5 h-5" />
                  Shop
                </motion.button>
              </Link>
            )}

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSignOut}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-full text-white font-medium transition"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
