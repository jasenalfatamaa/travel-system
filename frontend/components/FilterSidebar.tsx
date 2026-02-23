import React from 'react';

interface FilterSidebarProps {
  currentPrice: number;
  onPriceChange: (price: number) => void;
  selectedDurations: string[];
  onDurationChange: (duration: string) => void;
  selectedCategories: string[];
  onCategoryChange: (category: string) => void;
  selectedStatuses: string[];
  onStatusChange: (status: string) => void;
  onReset: () => void;
}

const FilterSidebar: React.FC<FilterSidebarProps> = ({ 
  currentPrice, 
  onPriceChange,
  selectedDurations,
  onDurationChange,
  selectedCategories,
  onCategoryChange,
  selectedStatuses,
  onStatusChange,
  onReset
}) => {
  const formatIDR = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const handleCheckboxChange = (
    item: string, 
    onChange: (item: string) => void
  ) => {
    onChange(item);
  };

  const isSelected = (item: string, selection: string[]) => selection.includes(item);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 lg:sticky lg:top-24">
      <div className="flex justify-between items-center mb-6">
         <h3 className="font-extrabold text-gray-900 text-lg">Filter</h3>
         <button 
            onClick={onReset}
            className="text-xs font-bold text-sky-600 hover:text-sky-700 hover:underline transition-colors"
         >
            Hapus semua
         </button>
      </div>
      
      {/* Budget */}
      <div className="mb-6 pb-6 border-b border-gray-100">
         <div className="flex justify-between items-center mb-4">
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Budget Maksimal</h4>
         </div>
         <div className="px-1">
            <input 
                type="range" 
                min="500000" 
                max="10000000" 
                step="100000"
                value={currentPrice} 
                onChange={(e) => onPriceChange(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-sky-600" 
            />
            <div className="flex justify-between items-center mt-3">
                <span className="text-xs font-medium text-gray-500">{formatIDR(500000)}</span>
                <span className="text-sm font-bold text-gray-900 bg-gray-100 px-2 py-1 rounded border border-gray-200">{formatIDR(currentPrice)}</span>
            </div>
         </div>
      </div>

      {/* Status Ketersediaan */}
      <div className="mb-6 pb-6 border-b border-gray-100">
         <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Status</h4>
         <div className="space-y-1">
            {['Tersedia', 'Penuh'].map((status) => (
                <label key={status} className="flex items-center cursor-pointer group hover:bg-gray-50 -mx-2 px-2 py-2 rounded-lg transition-colors">
                    <input 
                        type="checkbox" 
                        checked={isSelected(status, selectedStatuses)}
                        onChange={() => handleCheckboxChange(status, onStatusChange)}
                        className="w-5 h-5 rounded border-gray-300 text-sky-600 focus:ring-sky-500 focus:ring-offset-0 cursor-pointer" 
                    />
                    <div className="flex-1 ml-3 flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{status}</span>
                    </div>
                </label>
            ))}
         </div>
      </div>

      {/* Durasi Trip */}
      <div className="mb-6 pb-6 border-b border-gray-100">
         <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Durasi Trip</h4>
         <div className="space-y-1">
            {['< 3 Hari', '3 - 5 Hari', '> 5 Hari'].map((duration) => (
                <label key={duration} className="flex items-center cursor-pointer group hover:bg-gray-50 -mx-2 px-2 py-2 rounded-lg transition-colors">
                    <input 
                        type="checkbox" 
                        checked={isSelected(duration, selectedDurations)}
                        onChange={() => handleCheckboxChange(duration, onDurationChange)}
                        className="w-5 h-5 rounded border-gray-300 text-sky-600 focus:ring-sky-500 focus:ring-offset-0 cursor-pointer" 
                    />
                    <div className="flex-1 ml-3 flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{duration}</span>
                    </div>
                </label>
            ))}
         </div>
      </div>

       {/* Kategori */}
      <div className="mb-6 pb-6 border-b border-gray-100">
         <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Kategori</h4>
         <div className="space-y-1">
            {['Adventure', 'Beach & Island', 'Sailing', 'Diving', 'Heritage & Culture', 'Family Friendly'].map((category) => (
                <label key={category} className="flex items-center cursor-pointer group hover:bg-gray-50 -mx-2 px-2 py-2 rounded-lg transition-colors">
                    <input 
                        type="checkbox" 
                        checked={isSelected(category, selectedCategories)}
                        onChange={() => handleCheckboxChange(category, onCategoryChange)}
                        className="w-5 h-5 rounded border-gray-300 text-sky-600 focus:ring-sky-500 focus:ring-offset-0 cursor-pointer" 
                    />
                    <div className="flex-1 ml-3 flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{category}</span>
                    </div>
                </label>
            ))}
         </div>
      </div>

    </div>
  );
};

export default FilterSidebar;