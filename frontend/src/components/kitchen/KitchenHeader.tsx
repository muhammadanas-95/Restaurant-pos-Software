import React from 'react';
import { BookOpen } from 'lucide-react';

interface HeaderProps {
  activeFilter: string;
  setActiveFilter: (filter: string) => void;
  setLoading: (loading: boolean) => void;
  // Nayi props add ki hain
  currentView: 'active' | 'history' |'inventory'; 
  setView: (view: 'active' | 'history' |'inventory') => void;
}

export const KitchenHeader: React.FC<HeaderProps> = ({ 
  activeFilter, 
  setActiveFilter, 
  setLoading,
  currentView,
  setView 
}) => {
  const filters = ['All', 'Dine-in', 'Delivery', 'Takeaway'];

  return (
    <header className="flex flex-col md:flex-row items-center justify-between border-b-4 border-primary bg-slate-900 px-6 py-4 gap-4 shrink-0">
      <div className="flex items-center gap-6 w-full md:w-auto">
        <div className="flex items-center gap-3 text-primary">
          <BookOpen size={28} className="text-primary" />
          <h2 className="text-2xl font-black tracking-tight uppercase text-primary">Kitchen<span className="text-white">OS</span></h2>
        </div>
        
        {/* Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-6">
          <button 
            onClick={() => setView('active')}
            className={`text-sm font-bold uppercase tracking-wide transition-colors ${currentView === 'active' ? 'text-primary' : 'text-white/80 hover:text-white'}`}
          >
            Active Orders
          </button>
          <button 
            onClick={() => setView('history')}
            className={`text-sm font-bold uppercase tracking-wide transition-colors ${currentView === 'history' ? 'text-primary' : 'text-white/80 hover:text-white'}`}
          >
            History
          </button>
          <button 
            onClick={() => setView('inventory')}
            className={`text-sm font-bold uppercase tracking-wide transition-colors ${currentView === 'inventory' ? 'text-primary' : 'text-white/80 hover:text-white'}`}>
            Inventory
          </button>
        </nav>
      </div>

      <div className="flex items-center justify-between w-full md:w-auto gap-4">
        {/* Filter Buttons - Sirf Active Orders mein dikhayein (Optional) */}
        {currentView === 'active' && (
          <div className="flex bg-white/10 rounded-xl p-1 max-w-full overflow-x-auto no-scrollbar">
                {filters.map(f => (
                <button 
                    key={f}
                    onClick={() => { 
                    setLoading(true); 
                    setActiveFilter(f); // Jab ye change hoga, useEffect fetchOrders dobara call karega
                    }}
                    className={`px-3 md:px-5 py-2 rounded-lg text-xs md:text-sm font-bold uppercase whitespace-nowrap transition-all ${
                    activeFilter === f ? 'bg-primary text-slate-900' : 'text-white/80 hover:text-white'
                    }`}
                >
                    {f}
                </button>
                ))}
          </div>
        )}
        
        <div className="hidden sm:flex items-center gap-3 border-l border-white/10 pl-4 md:pl-6">
          <div className="text-right whitespace-nowrap">
            <p className="text-sm font-bold text-white leading-tight">Chef Anas</p>
            <p className="text-xs text-primary font-semibold leading-tight">Head Chef</p>
          </div>
         <img 
            src="https://ui-avatars.com/api/?name=Anas&background=D4A574&color=1A1F2E" 
            alt="Chef Anas" 
            className="size-11 rounded-full object-cover shrink-0" 
            />
      </div>
    </div>
    </header>
  );
};
