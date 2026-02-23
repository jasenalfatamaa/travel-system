import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flight, SearchParams } from '../types';
import { getDestinationImage, FALLBACK_IMAGE } from '../utils/imageDefaults';

interface FlightCardProps {
  flight: Flight;
  originCode: string;
  destinationCode: string;
  searchParams: SearchParams | null;
  onSelect?: (flight: Flight) => void;
}

const FlightCard: React.FC<FlightCardProps> = ({ flight, originCode, destinationCode, searchParams, onSelect }) => {
  const navigate = useNavigate();
  const isFull = flight.availability === 'Penuh';
  
  // Calculate Progress Data
  const quota = flight.quota || 15;
  const filled = flight.filled || 0;
  const percentage = Math.min(100, Math.round((filled / quota) * 100));
  const remaining = quota - filled;
  const isUrgent = !isFull && remaining <= 3 && remaining > 0;
  
  const [imageSrc, setImageSrc] = useState<string>(
    flight.imageUrl || getDestinationImage(flight.airline)
  );

  useEffect(() => {
    setImageSrc(flight.imageUrl || getDestinationImage(flight.airline));
  }, [flight.imageUrl, flight.airline]);

  const handleSelect = () => {
    if (isFull) return;
    if (onSelect) {
        onSelect(flight);
    } else {
        navigate('/book', { 
            state: { flight, originCode, destinationCode, searchParams } 
        });
    }
  };

  const handleImageError = () => {
      setImageSrc(FALLBACK_IMAGE);
  };

  const displayDuration = searchParams?.cabinClass?.includes('Hari') 
    ? searchParams.cabinClass
    : flight.duration;

  const formatIDR = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div 
        onClick={handleSelect}
        className={`group bg-white rounded-2xl shadow-sm border border-gray-200 transition-all duration-300 relative overflow-hidden flex flex-col md:flex-row z-0 ${
            isFull 
            ? 'opacity-80 grayscale-[0.8] cursor-default' 
            : 'hover:shadow-xl hover:border-sky-200 cursor-pointer'
        }`}
    >
        {/* Banner Image */}
        <div className="w-full md:w-[320px] md:min-h-[280px] h-56 relative overflow-hidden bg-gray-100 shrink-0">
            <img 
                src={imageSrc} 
                alt={flight.airline} 
                onError={handleImageError}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent md:hidden"></div>
            
            {/* Badges */}
            <div className="absolute top-4 left-4 flex gap-2">
                 <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wide shadow-sm backdrop-blur-md border border-white/20 text-white ${
                    isFull ? 'bg-red-500/90' : 'bg-sky-600/90'
                 }`}>
                    {isFull ? 'Sold Out' : 'Open Trip'}
                 </span>
            </div>
        </div>

        {/* Content Section */}
        <div className="flex-1 p-4 md:p-6 flex flex-col justify-between relative">
            
            {/* Header: Title & Info */}
            <div className="mb-4 md:mb-5">
                <div className="flex justify-between items-start gap-4">
                    <div>
                        <h3 className="font-black text-gray-900 text-lg md:text-2xl mb-1 group-hover:text-sky-600 transition-colors line-clamp-2 md:line-clamp-none">
                            {flight.airline}
                        </h3>
                        <p className="text-sm font-medium text-gray-500 flex items-center gap-1.5">
                            <i className="ki-duotone ki-geolocation text-sky-500">
                                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                            </i>
                            {displayDuration} • Start {originCode}
                        </p>
                    </div>
                    {/* Price - Top Right on Desktop */}
                    <div className="text-right hidden md:block shrink-0">
                        <span className="block text-xs text-gray-400 font-bold uppercase tracking-wide mb-0.5">Start From</span>
                        <span className="block text-2xl font-black text-sky-600">{formatIDR(flight.price)}</span>
                    </div>
                </div>
            </div>

            {/* Package Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-4 md:mb-6">
                
                {/* 1. Included Destinations */}
                <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-red-50 text-red-500 flex items-center justify-center text-[10px]">📍</span>
                        Included
                    </h4>
                    <ul className="text-xs text-gray-600 space-y-1.5 font-medium">
                        {(flight.includedPlaces || ['Destinasi Utama']).slice(0, 3).map((place, i) => (
                            <li key={i} className="flex items-start gap-1.5 truncate">
                                <span className="w-1 h-1 rounded-full bg-red-300 mt-1.5 shrink-0"></span>
                                <span className="truncate">{place}</span>
                            </li>
                        ))}
                        {(flight.includedPlaces?.length || 0) > 3 && (
                            <li className="text-gray-400 pl-2.5">+{(flight.includedPlaces?.length || 0) - 3} lainnya</li>
                        )}
                    </ul>
                </div>

                {/* 2. Activities */}
                <div className="space-y-2 hidden sm:block">
                    <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center text-[10px]">🎯</span>
                        Activities
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                        {(flight.activities || ['Sightseeing']).slice(0, 4).map((act, i) => (
                            <span key={i} className="px-2 py-0.5 rounded bg-orange-50 border border-orange-100 text-orange-700 text-[10px] font-bold">
                                {act}
                            </span>
                        ))}
                    </div>
                </div>

                {/* 3. Facilities/Benefits */}
                <div className="space-y-2 hidden sm:block">
                    <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-green-50 text-green-500 flex items-center justify-center text-[10px]">🎁</span>
                        Benefits
                    </h4>
                    <div className="flex flex-wrap gap-2">
                         {(flight.facilities || ['All Inclusive']).slice(0, 4).map((fac, i) => (
                            <span key={i} className="inline-block px-2.5 py-1 rounded-full bg-green-50 text-green-700 text-[10px] font-bold border border-green-100">
                                {fac}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer: Stats & Button */}
            <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Stats */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                     <div className="w-full sm:w-auto">
                        <span className="text-[10px] text-gray-400 font-bold uppercase block mb-0.5">Availability</span>
                        <div className="flex items-center gap-2">
                             <div className="h-2 w-full sm:w-20 bg-gray-100 rounded-full overflow-hidden">
                                 <div 
                                    className={`h-full rounded-full ${isFull ? 'bg-red-500' : isUrgent ? 'bg-amber-500' : 'bg-sky-500'}`} 
                                    style={{ width: `${percentage}%` }}
                                 ></div>
                             </div>
                             <span className="text-xs font-bold text-gray-700">{filled}/{quota}</span>
                        </div>
                     </div>
                </div>

                {/* Mobile Price & Button */}
                <div className="flex items-center justify-between w-full sm:w-auto gap-4">
                     <div className="block md:hidden text-left">
                        <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wide">Start From</span>
                        <span className="block text-xl font-black text-sky-600">{formatIDR(flight.price)}</span>
                    </div>
                    
                    <button 
                        disabled={isFull}
                        onClick={(e) => { e.stopPropagation(); handleSelect(); }}
                        className={`px-6 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all flex items-center gap-2 flex-1 sm:flex-initial justify-center ${
                            isFull 
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none' 
                            : 'bg-sky-600 hover:bg-sky-700 text-white hover:shadow-lg hover:shadow-sky-500/30'
                        }`}
                    >
                        {isFull ? 'Full' : 'Pilih Paket'}
                        {!isFull && <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" /></svg>}
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default FlightCard;