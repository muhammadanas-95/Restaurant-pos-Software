import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Loader2, Eye, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { OrderPreviewModal } from './OrderPreviewModal'; // Import modal
import Swal from 'sweetalert2';

export const KitchenHistory = () => {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  
  // Modal State
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  const fetchHistory = async (page = 1) => {
    setLoading(true);
    try {
      const response = await axios.get(`http://127.0.0.1:8000/api/kitchen-history?page=${page}`);
      setHistory(response.data.data);
      setCurrentPage(response.data.current_page);
      setLastPage(response.data.last_page);
    } catch (error) {
      console.error("History Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReopen = async (orderId: number) => {
  // Confirm with SweetAlert
  const result = await Swal.fire({
    title: 'Move back to Kitchen?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, Re-open!',
    confirmButtonColor: '#1A1F2E',
    background: '#FFFFFF',
    color: '#1A1F2E'
  });

  if (result.isConfirmed) {
    try {
      // Resource controller ka 'update' route call ho raha hai
      const response = await axios.put(`http://127.0.0.1:8000/api/kitchen-history/${orderId}`, {
        reopen: true // Yeh 'reopen' key backend check karega
      });

      if (response.data.success) {
        setHistory(prev => prev.filter(o => o.id !== orderId));
        Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Sent to Kitchen!', showConfirmButton: false, timer: 1500 });
      }
    } catch (error) {
      Swal.fire('Error', 'Update failed', 'error');
    }
  }
};

  useEffect(() => { fetchHistory(currentPage); }, [currentPage]);

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto w-full animate-in fade-in">
      
      {/* Render Modal if an order is selected */}
      {selectedOrder && (
        <OrderPreviewModal 
          order={selectedOrder} 
          onClose={() => setSelectedOrder(null)} 
        />
      )}

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">Order Logs</h2>
        
        {/* Pagination Logic (Same as before) */}
        <div className="flex gap-2">
          <button 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
            className="p-2 rounded-lg bg-slate-900 text-white hover:bg-primary hover:text-slate-900 disabled:opacity-30 transition-all"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="flex items-center px-4 text-sm font-semibold text-slate-700">
            Page {currentPage} of {lastPage}
          </span>
          <button 
            disabled={currentPage === lastPage}
            onClick={() => setCurrentPage(prev => prev + 1)}
            className="p-2 rounded-lg bg-slate-900 text-white hover:bg-primary hover:text-slate-900 disabled:opacity-30 transition-all"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto shadow-sm">
        {loading ? (
          <div className="p-20 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-slate-900">
              <tr>
                <th className="p-5 text-sm font-bold text-white">Order</th>
                <th className="p-5 text-sm font-bold text-white">Items Summary</th>
                <th className="p-5 text-sm font-bold text-white text-right">Actions</th>
              </tr>
            </thead>
           <tbody className="divide-y divide-slate-200">
                {history.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-5 font-black text-2xl text-slate-900">#{order.id}</td>
                    <td className="p-5 text-base font-semibold text-slate-700">
                        {order.items?.map((i: any) => i.product?.name).join(', ')}
                    </td>
                    <td className="p-5 text-right flex justify-end gap-2">
                        {/* Preview Button */}
                        <button 
                        onClick={() => setSelectedOrder(order)}
                        className="p-2.5 rounded-xl bg-slate-900 text-white hover:bg-primary hover:text-slate-900 transition-all"
                        >
                        <Eye size={18} />
                        </button>

                        {/* Re-open Button - Ab yeh functional hai */}
                        <button 
                        onClick={() => handleReopen(order.id)}
                        className="p-2.5 rounded-xl bg-primary text-slate-900 hover:bg-slate-900 hover:text-white transition-all"
                        title="Move back to Active Kitchen"
                        >
                        <RotateCcw size={18} />
                        </button>
                    </td>
                    </tr>
                ))}
                </tbody>
          </table>
        )}
      </div>
    </div>
  );
};