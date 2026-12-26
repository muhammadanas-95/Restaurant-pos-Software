import React from 'react';
import { X, Clock, Hash, Utensils } from 'lucide-react';

interface ModalProps {
  order: any;
  onClose: () => void;
}

export const OrderPreviewModal: React.FC<ModalProps> = ({ order, onClose }) => {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 flex justify-between items-center bg-slate-900">
          <div>
            <div className="flex items-center gap-2 text-primary mb-1">
              <Hash size={16} className="font-bold" />
              <span className="text-xl font-black uppercase tracking-tighter">Order {order.id}</span>
            </div>
            <p className="text-sm font-medium text-white/80">
              Completed at {new Date(order.kitchen_ready_at || order.updated_at).toLocaleTimeString()}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-700 mb-4">Items Summary</h3>
            {order.items?.map((item: any, idx: number) => (
              <div key={idx} className="flex items-start justify-between bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="flex gap-4">
                  <span className="size-8 rounded-lg bg-primary text-slate-900 flex items-center justify-center font-black text-sm">
                    {item.quantity || item.qty}x
                  </span>
                  <div>
                    <p className="font-bold text-lg text-slate-900">{item.product?.name || item.name}</p>
                    {item.notes && (
                      <p className="text-sm text-red-600 mt-1 italic">Note: {item.notes}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {order.notes && (
            <div className="mt-6 p-4 rounded-2xl bg-red-50 border border-red-500/20">
              <p className="text-sm font-bold text-red-600 mb-1">Special Instructions</p>
              <p className="text-base text-slate-900">{order.notes}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-200">
          <button 
            onClick={onClose}
            className="w-full py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest text-xs transition-all"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};