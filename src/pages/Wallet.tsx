import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Coins, TrendingUp, TrendingDown, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { WalletBar } from '../components/WalletBar';

type TransactionRow = {
  id: string;
  // ✅ รองรับทั้ง 2 แบบ เผื่อ schema ยังไม่ตรง
  amount?: number | null;
  delta?: number | null;

  type?: string | null;
  reason: string;
  ref_id: string;
  game_id: string | null;
  created_at: string;
};

export default function Wallet() {
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [testLoading, setTestLoading] = useState(false);
  const { user, session } = useAuth();

  const getTxValue = (tx: TransactionRow) => {
    const v = (tx.delta ?? tx.amount ?? 0);
    return Number(v) || 0;
  };

  useEffect(() => {
    if (!user) return;

    fetchTransactions();

    const channel = supabase
      .channel('ledger-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'wallet_ledger',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setTransactions((prev) => [payload.new as TransactionRow, ...prev]);
          // ✅ ให้ WalletBar รีเฟรชยอดถ้าคุณทำไว้
          window.dispatchEvent(new CustomEvent('wallet-updated'));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const fetchTransactions = async () => {
    if (!user) return;

    setLoading(true);

    // ✅ เลือก field ให้ตรง schema (delta/amount)
    // ถ้าคุณมั่นใจว่าใช้ delta แล้ว เปลี่ยนเป็น select('id,delta,type,reason,ref_id,game_id,created_at')
    const { data, error } = await supabase
      .from('wallet_ledger')
      .select('id, amount, delta, type, reason, ref_id, game_id, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('Error fetching transactions:', error);
    } else {
      setTransactions((data as TransactionRow[]) || []);
    }

    setLoading(false);
  };

  const handleTestAdd = async (amount: number) => {
    if (!session?.access_token) return;

    setTestLoading(true);
    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/wallet_add_test`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          apikey: import.meta.env.VITE_SUPABASE_ANON_KEY, // ✅ สำคัญมาก
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount,
          ref_id: `test-${crypto.randomUUID()}`,
          reason: 'topup_test',
          game_id: null,
        }),
      });

      const result = await response.json().catch(() => ({}));

      // ✅ อย่าเช็คแค่ response.ok
      if (!response.ok || !result?.success) {
        const msg =
          result?.details ||
          result?.error ||
          `Failed to add coins (HTTP ${response.status})`;
        throw new Error(msg);
      }

      console.log('Coins added:', result);

      // ✅ รีเฟรชรายการ + ส่ง event ให้ WalletBar อัปเดตยอด
      await fetchTransactions();
      window.dispatchEvent(new CustomEvent('wallet-updated'));
    } catch (error: any) {
      console.error('Error adding coins:', error);
      alert(error?.message || 'Failed to add coins. Please try again.');
    } finally {
      setTestLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <WalletBar />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-3xl font-bold text-white mb-4">My Wallet</h2>

          <div className="flex gap-4 mb-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleTestAdd(100)}
              disabled={testLoading}
              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition disabled:opacity-50"
            >
              <Coins className="w-5 h-5" />
              Test Add +100
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleTestAdd(500)}
              disabled={testLoading}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition disabled:opacity-50"
            >
              <Coins className="w-5 h-5" />
              Test Add +500
            </motion.button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20"
        >
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Transaction History
          </h3>

          {loading ? (
            <div className="text-center py-8 text-slate-300">Loading...</div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              No transactions yet. Try adding some test coins!
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => {
                const value = getTxValue(tx);
                return (
                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between bg-white/5 hover:bg-white/10 rounded-lg p-4 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          value > 0
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {value > 0 ? (
                          <TrendingUp className="w-5 h-5" />
                        ) : (
                          <TrendingDown className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <div className="text-white font-medium">{tx.reason}</div>
                        <div className="text-slate-400 text-sm">
                          {formatDate(tx.created_at)}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`text-lg font-bold ${
                        value > 0 ? 'text-green-400' : 'text-red-400'
                      }`}
                    >
                      {value > 0 ? '+' : ''}
                      {value.toLocaleString()}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
