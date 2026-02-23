import React, { useState, useEffect } from 'react';
import { getDestinationImage, FALLBACK_IMAGE } from '../utils/imageDefaults';

interface PromoSectionProps {
  onDestinationSelect: (destination: string) => void;
}

interface DestinationCard {
  city: string; // Used as Package Name
  country: string;
  price: number;
  image: string;
  tag: string;
  availability?: string;
}

const defaultDestinations: DestinationCard[] = [
  { city: 'Explore Labuan Bajo', country: 'Indonesia', price: 2500000, image: getDestinationImage('Labuan Bajo'), tag: 'Best Seller' },
  { city: 'Magical Raja Ampat', country: 'Indonesia', price: 5500000, image: getDestinationImage('Raja Ampat'), tag: 'Premium' },
  { city: 'Sumba Adventure', country: 'Indonesia', price: 3500000, image: getDestinationImage('Sumba'), tag: 'Exotic' },
  { city: 'Bromo Midnight', country: 'Indonesia', price: 350000, image: getDestinationImage('Bromo'), tag: 'Popular' },
];

const PromoSection: React.FC<PromoSectionProps> = ({ onDestinationSelect }) => {
  const [destinations, setDestinations] = useState<DestinationCard[]>(defaultDestinations);

  useEffect(() => {
    // 1. Attempt to load specific "Destinations" managed by Admin
    const storedDestinations = localStorage.getItem('skyTravel_destinations');
    if (storedDestinations) {
        try {
            const parsed = JSON.parse(storedDestinations);
            if (Array.isArray(parsed)) {
                // Filter only visible destinations for the landing page
                const visibleDestinations = parsed.filter((d: any) => d.isVisible !== false);
                
                const mapped: DestinationCard[] = visibleDestinations.map((d: any) => ({
                    city: d.name,
                    country: 'Indonesia',
                    price: d.price || 1000000, 
                    image: d.imageUrl || getDestinationImage(d.name),
                    tag: d.tag || 'Package',
                    availability: d.status
                }));
                // If local storage is empty/default, use defaultDestinations
                if (mapped.length > 0) setDestinations(mapped);
            }
        } catch (e) {
            console.error("Error loading destinations:", e);
        }
    }
  }, []);

  const formatIDR = (val: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(val);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
      e.currentTarget.onerror = null;
      e.currentTarget.src = FALLBACK_IMAGE;
  };

  const handleSeeAllClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const section = document.getElementById('destinations-grid');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="mt-16 sm:mt-20 animate-fade-in-up">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 sm:mb-8 gap-4 px-4">
            <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Trip Packages</h2>
                <p className="text-gray-500 mt-2 text-sm sm:text-base">All-in-one travel packages for your best experience.</p>
            </div>
            <a 
                href="#destinations-grid" 
                onClick={handleSeeAllClick}
                className="text-sky-600 font-bold hover:text-sky-700 hover:underline flex items-center gap-1 transition-colors text-sm"
            >
                See all packages 
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" /></svg>
            </a>
        </div>

        {destinations.length === 0 ? (
            <div className="px-4">
                <div className="flex flex-col items-center justify-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-center">
                     <p className="text-gray-500 font-medium">No packages available at the moment.</p>
                </div>
            </div>
        ) : (
            <div id="destinations-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 px-4 scroll-mt-28">
                {destinations.slice(0, 4).map((dest, idx) => (
                    <div 
                        key={idx} 
                        onClick={() => onDestinationSelect(dest.city)}
                        className="group relative h-[280px] sm:h-[320px] rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-all duration-300"
                    >
                        <img 
                            src={dest.image} 
                            alt={dest.city} 
                            onError={handleImageError}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90"></div>
                        
                        <div className="absolute top-4 left-4">
                            <span className="bg-white/20 backdrop-blur-md border border-white/20 text-white text-[10px] sm:text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                                {dest.tag}
                            </span>
                        </div>

                         {/* Availability Status Badge */}
                         {dest.availability && (
                            <div className={`absolute top-4 right-4 z-20 px-2 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wide shadow-sm backdrop-blur-sm border border-white/10 ${
                                dest.availability === 'Penuh' 
                                ? 'bg-red-500 text-white' 
                                : 'bg-sky-500 text-white'
                            }`}>
                                {dest.availability}
                            </div>
                        )}

                        <div className="absolute bottom-0 left-0 w-full p-4 sm:p-6 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                            <h3 className="text-xl sm:text-2xl font-bold text-white mb-1 line-clamp-1">{dest.city}</h3>
                            <p className="text-gray-300 text-xs sm:text-sm font-medium mb-3">{dest.country}</p>
                            <div className="flex items-center justify-between border-t border-white/20 pt-3">
                                <div>
                                    <span className="text-[10px] sm:text-xs text-gray-400 block">Package Price</span>
                                    <span className="text-base sm:text-lg font-bold text-white">{formatIDR(dest.price)}</span>
                                </div>
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white text-sky-600 flex items-center justify-center transform translate-x-10 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
                                        <path fillRule="evenodd" d="M12.97 3.97a.75.75 0 011.06 0l7.5 7.5a.75.75 0 010 1.06l-7.5 7.5a.75.75 0 11-1.06-1.06l6.22-6.22H3a.75.75 0 010-1.5h16.19l-6.22-6.22a.75.75 0 010-1.06z" clipRule="evenodd" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};

export default PromoSection;