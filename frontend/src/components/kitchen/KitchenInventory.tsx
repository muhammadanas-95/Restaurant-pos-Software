import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Package, 
  Loader2, 
  RefreshCcw, 
  UtensilsCrossed, 
  Clock, 
  ChevronRight 
} from 'lucide-react';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

interface KitchenItem {
  stock_id: number;
  item_name: string;
  category_name: string;
  total_qty: number;
  unit: string;
  last_issued_at: string;
}

export const KitchenInventory = () => {
  const [items, setItems] = useState<KitchenItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchKitchenData = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/kitchen-stock`);
      setItems(res.data);
    } catch (error) {
      console.error("Error fetching kitchen inventory:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKitchenData();
  }, []);

  return (
    <div className="min-h-full bg-slate-50 p-4 lg:p-8 text-slate-700 font-sans">
      {/* --- Top Navigation / Header --- */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tight text-slate-900 flex items-center gap-3">
            <UtensilsCrossed className="text-primary" size={36} />
            Kitchen <span className="text-primary">Pantry</span>
          </h1>
          <p className="text-base font-medium text-slate-700 mt-1">
            Real-time Issued Stock Monitoring
          </p>
        </div>

        <button 
          onClick={fetchKitchenData}
          className="group flex items-center gap-3 bg-slate-900 hover:bg-slate-800 text-primary p-2 pr-6 rounded-2xl transition-all active:scale-95"
        >
          <div className="bg-white/10 p-3 rounded-xl transition-colors">
            <RefreshCcw size={20} className={`${loading ? 'animate-spin' : ''}`} />
          </div>
          <span className="text-sm font-bold text-white">Refresh Stock</span>
        </button>
      </div>

      {/* --- Main Content --- */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-40 gap-4">
          <Loader2 className="animate-spin text-primary" size={48} />
          <p className="text-sm font-bold text-slate-700">Syncing with Main Store...</p>
        </div>
      ) : items.length > 0 ? (
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div 
              key={item.stock_id} 
              className="bg-white border border-slate-200 border-t-4 border-t-primary p-6 rounded-2xl shadow-sm transition-all group hover:shadow-md"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="size-14 bg-slate-900 rounded-2xl flex items-center justify-center text-primary">
                  <Package size={24} />
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-slate-700 mb-1">Total Issued</div>
                  <div className="flex items-baseline justify-end gap-1">
                    <span className="text-5xl font-black text-slate-900 tracking-tight leading-none">{item.total_qty}</span>
                    <span className="text-lg font-bold text-slate-700">{item.unit}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1 mb-6">
                <p className="text-sm font-semibold text-slate-500">{item.category_name}</p>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">{item.item_name}</h3>
              </div>

              <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-700">
                  <Clock size={14} />
                  <span className="text-sm font-semibold">
                    Recv: {new Date(item.last_issued_at).toLocaleDateString()}
                  </span>
                </div>
                <button className="text-primary group-hover:translate-x-1 transition-transform">
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="max-w-md mx-auto text-center py-40 text-slate-500">
          <div className="bg-slate-200 size-20 rounded-full flex items-center justify-center mx-auto mb-6">
             <Package size={32} />
          </div>
          <h2 className="text-2xl font-black uppercase">Pantry is Empty</h2>
          <p className="text-xs font-bold mt-2 uppercase tracking-widest">No stock has been issued to the kitchen yet.</p>
        </div>
      )}
    </div>
  );
};