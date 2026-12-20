import React from 'react';
import { 
  TrendingUp, 
  Wallet, 
  ShoppingBag, 
  Calendar, 
  Download, 
  Table as TableIcon,
  Plus
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';

// Stats Card with design system specs (Navy Blue icon bg, Gold metric font-mono, 8px radius, subtle shadow)
const StatCard = ({ title, value, icon: Icon }) => (
  <div className="bg-white p-5 rounded-lg border border-[#E0E0E0] shadow-[0_2px_8px_rgba(0,0,0,0.05)] transition-all duration-300 hover:border-[#D4A574]/40 hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)]">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 rounded-lg bg-[#1A1F2E] text-[#D4A574] shadow-sm">
        <Icon size={20} />
      </div>
    </div>
    <p className="text-[#7F8C8D] text-xs font-semibold uppercase tracking-wider">{title}</p>
    <h3 className="text-2xl font-bold font-mono text-[#D4A574] mt-1.5">{value}</h3>
  </div>
);

export default function Dashboard() {
  return (
    <div className="space-y-8 font-sans text-[#2C3E50] antialiased">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1F2E] tracking-tight">Dashboard Overview</h1>
          <p className="text-[#7F8C8D] text-sm mt-1 font-medium">Ready for real-time data integration.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-transparent border-2 border-[#D4A574] text-[#1A1F2E] text-sm font-semibold rounded-[6px] hover:bg-[#D4A574]/10 transition-all">
            <Calendar size={18} />
            Today
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-[#1A1F2E] text-white text-sm font-semibold rounded-[6px] hover:bg-[#0F1419] transition-all shadow-md">
            <Download size={18} />
            Export Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Today's Revenue" value="Rs. 0.00" icon={Wallet} />
        <StatCard title="Total Orders" value="0" icon={ShoppingBag} />
        <StatCard title="Active Tables" value="0 / 0" icon={TableIcon} />
        <StatCard title="Avg. Ticket Value" value="Rs. 0.00" icon={TrendingUp} />
      </div>


      {/* Empty Recent Transactions Table */}
      <div className="bg-white rounded-lg border border-[#E0E0E0] shadow-[0_2px_8px_rgba(0,0,0,0.05)] overflow-hidden">
        <div className="p-5 border-b border-[#E0E0E0] bg-[#F8F9FA]">
          <h3 className="font-semibold text-base text-[#1A1F2E]">Recent Transactions</h3>
        </div>
        <div className="p-12 text-center text-[#7F8C8D] bg-white">
          <p className="text-sm font-medium">No transactions found for the selected period.</p>
        </div>
      </div>
    </div>
  );
}