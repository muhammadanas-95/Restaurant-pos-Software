import React from 'react';
import { Clock } from 'lucide-react';

export interface OrderCardProps {
  order: any;
  onComplete: (id: string) => void;
}

// Sized for a wall screen: big order number, big quantities, dark text on white.
export const OrderCard: React.FC<OrderCardProps> = ({ order, onComplete }) => {
  const isCritical = order.is_critical || false;

  return (
    <div className={`flex flex-col w-full min-h-[380px] bg-white rounded-2xl border-2 shadow-md overflow-hidden
      ${isCritical ? 'border-red-600' : 'border-slate-200'}`}>

      {/* Header: navy normally, red once the order is late */}
      <div className={`px-5 py-4 flex justify-between items-center gap-3 text-white ${isCritical ? 'bg-red-600' : 'bg-slate-900'}`}>
        <h3 className="text-4xl lg:text-5xl font-black text-white tracking-tight leading-none truncate">#{order.id}</h3>
        <div className="flex items-center gap-2 shrink-0">
          <Clock size={22} />
          <span className="text-xl lg:text-2xl font-bold tabular-nums">{order.time}</span>
        </div>
      </div>

      {/* Order type */}
      <div className="px-5 py-2.5 flex flex-wrap items-center gap-2 bg-slate-50 border-b border-slate-200">
        <span className="px-3 py-1 rounded-lg text-base font-bold uppercase bg-primary text-slate-900">
          {order.typeLabel?.replace(/[_-]/g, ' ')}
        </span>
        {order.cardNumber && (
          <span className="px-3 py-1 rounded-lg text-base font-bold bg-white border border-slate-300 text-slate-900">
            Card #{order.cardNumber}
          </span>
        )}
        {isCritical && <span className="ml-auto text-base font-bold text-red-600">Late</span>}
      </div>

      {/* Items */}
      <div className="flex-1 px-5 divide-y divide-slate-200">
        {order.items.map((item: any, i: number) => (
          <div key={i} className="flex items-center gap-4 py-3">
            <div className="size-12 rounded-xl shrink-0 flex items-center justify-center font-black text-2xl bg-slate-900 text-primary">
              {item.qty}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-900 text-xl lg:text-2xl leading-tight break-words">{item.name}</p>
              {item.notes && <p className="text-base font-semibold text-red-600 mt-1">{item.notes}</p>}
            </div>
          </div>
        ))}

        {order.specialInstructions && (
          <div className="my-3 p-3 bg-red-50 rounded-xl border border-red-500/20">
            <p className="text-sm font-bold text-red-600">Kitchen note</p>
            <p className="text-lg text-slate-900 leading-tight">{order.specialInstructions}</p>
          </div>
        )}
      </div>

      <div className="p-5 pt-3">
        <button
          onClick={() => onComplete(order.id)}
          className="w-full py-4 rounded-xl font-bold text-lg uppercase tracking-wide bg-emerald-600 hover:bg-slate-900 text-white transition-all active:scale-95"
        >
          Mark as Ready
        </button>
      </div>
    </div>
  );
};
