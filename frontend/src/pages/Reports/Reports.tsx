import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  RefreshCw, 
  Calendar
} from 'lucide-react';

export default function Reports() {
  // --- States for Real Data ---
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://127.0.0.1:8000/api/orders');
      setOrders(response.data.data || response.data);
    } catch (error) {
      console.error('Error fetching orders for report:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = orders.filter(order => {
    if (order.status !== 'paid') return false;
    if (!order.created_at) return true;
    const orderDate = new Date(order.created_at).toISOString().split('T')[0];
    if (fromDate && orderDate < fromDate) return false;
    if (toDate && orderDate > toDate) return false;
    return true;
  });

  const totalSales = filteredOrders.reduce((acc, order) => acc + Number(order.total_amount), 0);
  const netProfit = totalSales * 0.75;

  return (
    <div className="min-h-full flex flex-col gap-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">Advanced Reports</h1>
          <p className="text-slate-500 font-medium text-sm">Detailed analytics for your restaurant's performance.</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-primary text-slate-900 rounded-xl text-sm font-black shadow-lg shadow-primary/20 hover:opacity-90 transition-all active:scale-95" onClick={fetchOrders}>
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} /> Run Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 lg:gap-8">
        {/* Sidebar Filters */}
        <div className="col-span-12 lg:col-span-3 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-black mb-6 flex items-center gap-2 text-[10px] uppercase tracking-widest text-slate-900">
              <Calendar size={16} className="text-primary" />
              Date Range
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">From</label>
                <input 
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="mt-2 w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm font-bold outline-none focus:bg-white transition-all text-slate-700"
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">To</label>
                <input 
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="mt-2 w-full p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm font-bold outline-none focus:bg-white transition-all text-slate-700"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button 
                  onClick={() => {
                    const d = new Date();
                    d.setDate(d.getDate() - 7);
                    setFromDate(d.toISOString().split('T')[0]);
                    setToDate(new Date().toISOString().split('T')[0]);
                  }}
                  className="text-[9px] p-2 bg-primary/10 text-primary font-black uppercase tracking-widest rounded-lg"
                >
                  Last 7D
                </button>
                <button 
                  onClick={() => {
                    const d = new Date();
                    d.setDate(1);
                    setFromDate(d.toISOString().split('T')[0]);
                    setToDate(new Date().toISOString().split('T')[0]);
                  }}
                  className="text-[9px] p-2 bg-slate-100 text-slate-500 font-black uppercase tracking-widest rounded-lg"
                >
                  Month
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Charts Area */}
        <div className="col-span-12 lg:col-span-9 space-y-6 md:space-y-8">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            {[
              { label: 'Total Sales', val: `Rs. ${totalSales.toFixed(2)}`, color: 'text-slate-900', desc: `${filteredOrders.length} Paid Orders` },
              { label: 'Net Profit', val: `Rs. ${netProfit.toFixed(2)}`, color: 'text-[#D4A574]', desc: 'Estimated 75% Margin' }
            ].map((m, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{m.label}</p>
                <h2 className={`text-2xl md:text-3xl font-black mt-2 ${m.color}`}>{m.val}</h2>
                <div className="mt-3 text-slate-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                   {m.desc}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      <footer className="mt-auto pt-5 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-3 text-xs font-bold uppercase tracking-wider text-slate-500 text-center md:text-left">
        <p className="text-xs text-slate-500">© 2026 VELO DINE</p>
        <div className="flex gap-4 md:gap-8">
          <a className="hover:text-primary transition-colors" href="#">Privacy</a>
          <a className="hover:text-primary transition-colors" href="#">Support</a>
          <a className="hover:text-primary transition-colors" href="#">Audit Logs</a>
        </div>
      </footer>
    </div>
  );
}