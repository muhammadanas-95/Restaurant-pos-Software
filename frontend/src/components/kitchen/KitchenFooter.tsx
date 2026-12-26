import React from 'react';
import { Clock, Hash, Utensils, Bike, ShoppingBag } from 'lucide-react';

interface FooterProps {
  orderCount: number;
  criticalCount: number;
  counts: {
    dineIn: number;
    delivery: number;
    takeaway: number;
  };
}

export const KitchenFooter: React.FC<FooterProps> = ({ orderCount, criticalCount, counts }) => {
  return (
    <footer className="bg-white border-t border-slate-200 px-4 lg:px-8 py-3 flex flex-wrap gap-x-8 gap-y-2 justify-between items-center shrink-0">
      
      {/* Real-time Counts per Category */}
      <div className="flex flex-wrap gap-x-6 gap-y-1">
        <div className="flex items-center gap-2 group">
          <div className="size-3 rounded-full bg-slate-900" />
          <p className="text-sm font-semibold text-slate-700">
            Dine-in: <span className="text-slate-900 ml-1 text-lg font-black">{counts.dineIn}</span>
          </p>
        </div>
        
        <div className="flex items-center gap-2 group">
          <div className="size-3 rounded-full bg-emerald-600" />
          <p className="text-sm font-semibold text-slate-700">
            Delivery: <span className="text-slate-900 ml-1 text-lg font-black">{counts.delivery}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 group">
          <div className="size-3 rounded-full bg-primary" />
          <p className="text-sm font-semibold text-slate-700">
            Takeaway: <span className="text-slate-900 ml-1 text-lg font-black">{counts.takeaway}</span>
          </p>
        </div>
      </div>

      {/* Summary Section */}
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-slate-700 leading-none">Total Active</p>
            <p className="text-3xl font-black text-slate-900 leading-none">{orderCount}</p>
          </div>
          <div className="hidden sm:flex size-10 rounded-xl bg-slate-900 items-center justify-center">
             <Hash size={20} className="text-primary" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-red-600 leading-none">Critical (15m+)</p>
            <p className="text-3xl font-black text-red-600 leading-none">{criticalCount}</p>
          </div>
          <div className="hidden sm:flex size-10 rounded-xl bg-red-50 items-center justify-center">
             <Clock size={20} className="text-red-600" />
          </div>
        </div>
      </div>
    </footer>
  );
};