import React, { useState, useEffect, useMemo } from 'react';
import Hero from './Hero';
import SearchForm from './SearchForm';
import PromoSection from './PromoSection';
import FilterSidebar from './FilterSidebar';
import FlightCard from './FlightCard';
import FlightSkeleton from './FlightSkeleton';
import PriceChart from './PriceChart';
import { getDestinationInsights } from '../services/geminiService';
import { Flight, SearchParams, PriceDataPoint, DestinationInsight } from '../types';
import { getDestinationImage } from '../utils/imageDefaults';

const Home: React.FC = () => {
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchParams, setSearchParams] = useState<SearchParams | null>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  
  // Insights State
  const [destinationInsights, setDestinationInsights] = useState<DestinationInsight | null>(null);
  const [priceHistory, setPriceHistory] = useState<PriceDataPoint[]>([]);

  // Filter States
  const [maxPrice, setMaxPrice] = useState(10000000);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedDurations, setSelectedDurations] = useState<string[]>([]);

  // Handlers for Filters
  const handleStatusChange = (status: string) => {
    setSelectedStatuses(prev => 
      prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
    );
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategories(prev => 
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const handleDurationChange = (dur: string) => {
    setSelectedDurations(prev => 
      prev.includes(dur) ? prev.filter(d => d !== dur) : [...prev, dur]
    );
  };

  const handleResetFilters = () => {
    setMaxPrice(10000000);
    setSelectedStatuses([]);
    setSelectedCategories([]);
    setSelectedDurations([]);
  };

  const handleSearch = async (params: SearchParams) => {
    setIsSearching(true);
    setHasSearched(true);
    setSearchParams(params);
    setFlights([]); // Clear previous
    setDestinationInsights(null);

    // Scroll to results
    setTimeout(() => {
        const element = document.getElementById('search-results');
        if (element) {
            const headerOffset = 100;
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            window.scrollTo({ top: offsetPosition, behavior: "smooth" });
        }
    }, 100);

    try {
        // 1. Fetch Insights from Gemini
        const insights = await getDestinationInsights(params.to);
        setDestinationInsights(insights);

        // 2. Generate Mock Price History
        const mockPrices: PriceDataPoint[] = [
            { month: 'Jan', price: 1200000 },
            { month: 'Feb', price: 1100000 },
            { month: 'Mar', price: 1350000 },
            { month: 'Apr', price: 1500000 },
            { month: 'May', price: 1400000 },
            { month: 'Jun', price: 1800000 },
        ];
        setPriceHistory(mockPrices);

        // 3. Generate Flights/Packages
        // Check if there are packages in localStorage
        const storedPackages = localStorage.getItem('skyTravel_packages');
        let availablePackages: Flight[] = [];

        if (storedPackages) {
            try {
                const parsed = JSON.parse(storedPackages);
                const query = params.to.toLowerCase();
                
                // Enhanced Filtering Logic
                availablePackages = parsed.filter((p: any) => {
                    const titleMatch = p.title.toLowerCase().includes(query);
                    const placeMatch = Array.isArray(p.includedPlaces) && p.includedPlaces.some((place: string) => place.toLowerCase().includes(query));
                    const activityMatch = Array.isArray(p.activities) && p.activities.some((act: string) => act.toLowerCase().includes(query));
                    
                    // Also support reverse matching (e.g. query "Sumba" matches "Sumba Adventure")
                    const queryInTitle = query.length > 3 && p.title.toLowerCase().includes(query);
                    const titleInQuery = p.title.toLowerCase().length > 3 && query.includes(p.title.toLowerCase());

                    return titleMatch || placeMatch || activityMatch || queryInTitle || titleInQuery;
                }).map((p: any) => ({
                    id: p.id,
                    airline: p.title,
                    airlineCode: 'PKT',
                    logoColor: 'bg-sky-500',
                    departureTime: '08:00',
                    arrivalTime: '17:00', // Dummy
                    duration: p.duration || params.cabinClass,
                    stops: 'All-in',
                    price: p.price,
                    availability: p.status,
                    quota: p.quota,
                    filled: p.filled,
                    imageUrl: p.imageUrl,
                    // Use Admin Data if available, fallback to Insight
                    activities: p.activities && p.activities.length > 0 ? p.activities : insights.activities,
                    includedPlaces: p.includedPlaces && p.includedPlaces.length > 0 ? p.includedPlaces : insights.topAttractions,
                    facilities: p.facilities && p.facilities.length > 0 ? p.facilities : (insights.facilities || ["Hotel", "Transport", "Makan", "Guide", "Dokumentasi"]),
                    category: p.category || 'Adventure'
                }));
            } catch (e) {}
        }

        // If no local packages found, generate a mock one based on Gemini
        if (availablePackages.length === 0) {
            // Generate basic mock
            const mockFlight: Flight = {
                id: Date.now(),
                airline: `${params.to} Premium Package`,
                airlineCode: 'PKT',
                logoColor: 'bg-sky-600',
                departureTime: '07:00',
                arrivalTime: '20:00',
                duration: params.cabinClass || '3 Hari 2 Malam',
                stops: 'All-Inclusive',
                price: params.to.toLowerCase().includes('raja ampat') ? 5500000 : 
                       params.to.toLowerCase().includes('labuan bajo') ? 2500000 : 
                       1500000,
                availability: 'Tersedia',
                quota: 20,
                filled: 5,
                imageUrl: getDestinationImage(params.to),
                activities: insights.activities,
                includedPlaces: insights.topAttractions,
                facilities: insights.facilities,
                category: 'Adventure'
            };
            availablePackages.push(mockFlight);
        }
        
        // Simulate delay
        setTimeout(() => {
            setFlights(availablePackages);
            setIsSearching(false);
        }, 1500);

    } catch (error) {
        console.error("Search error", error);
        setIsSearching(false);
    }
  };

  // Filter Logic
  const filteredFlights = useMemo(() => {
    // 1. Filter based on criteria
    const matches = flights.filter(flight => {
        // Budget Filter
        if (flight.price > maxPrice) return false;
        
        // Status Filter
        if (selectedStatuses.length > 0) {
            const status = flight.availability || 'Tersedia';
            if (!selectedStatuses.includes(status)) return false;
        }

        // Category Filter
        if (selectedCategories.length > 0) {
            const cat = flight.category || 'Adventure'; // Default
            if (!selectedCategories.includes(cat)) return false;
        }

        // Duration Filter
        if (selectedDurations.length > 0) {
             // Regex to extract the first number from string like "3 Hari" or "4D3N"
             const durationMatch = flight.duration.match(/(\d+)/);
             const days = durationMatch ? parseInt(durationMatch[1], 10) : 0;
             
             let match = false;
             if (selectedDurations.includes('< 3 Hari') && days > 0 && days < 3) match = true;
             if (selectedDurations.includes('3 - 5 Hari') && days >= 3 && days <= 5) match = true;
             if (selectedDurations.includes('> 5 Hari') && days > 5) match = true;
             
             if (!match) return false;
        }

        return true;
    });

    // 2. Grouping Logic: 1 Destination = 1 Package
    const groupedPackages = new Map<string, Flight>();

    matches.forEach(flight => {
        // Use Package Name (airline) as the unique grouping key
        const key = flight.airline;

        if (!groupedPackages.has(key)) {
            groupedPackages.set(key, { ...flight });
        } else {
            // Merge includedPlaces from duplicate entries into one combined list
            const existing = groupedPackages.get(key)!;
            const existingPlaces = existing.includedPlaces || [];
            const newPlaces = flight.includedPlaces || [];
            
            // Deduplicate and merge
            existing.includedPlaces = Array.from(new Set([...existingPlaces, ...newPlaces]));
            
            // Also merge activities if needed
            const existingActivities = existing.activities || [];
            const newActivities = flight.activities || [];
            existing.activities = Array.from(new Set([...existingActivities, ...newActivities]));
            
            // Merge Facilities
            const existingFacilities = existing.facilities || [];
            const newFacilities = flight.facilities || [];
            existing.facilities = Array.from(new Set([...existingFacilities, ...newFacilities]));
        }
    });

    return Array.from(groupedPackages.values());
  }, [flights, maxPrice, selectedStatuses, selectedCategories, selectedDurations]);

  const handlePromoSelect = (destination: string) => {
      // Simulate Search
      handleSearch({
          from: 'Indonesia',
          to: destination,
          departDate: new Date().toISOString().split('T')[0],
          returnDate: '',
          passengers: 1,
          cabinClass: '3 Hari 2 Malam'
      });
  };

  return (
    <div className="bg-white min-h-screen pb-20">
      <Hero />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        <SearchForm 
            onSearch={handleSearch} 
            isSearching={isSearching}
            initialDestination={searchParams?.to}
        />
        
        {/* Default View (Promo) when not searched */}
        {!hasSearched && (
            <PromoSection onDestinationSelect={handlePromoSelect} />
        )}

        {/* Search Results */}
        {hasSearched && (
            <div id="search-results" className="mt-16 animate-fade-in-up">
                
                {/* Destination Insights Header */}
                <div className="mb-8">
                     <div className="flex items-center gap-3 mb-2">
                        <span className="bg-sky-100 text-sky-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">Destination Insight</span>
                        <h2 className="text-3xl font-extrabold text-gray-900">Explore {searchParams?.to}</h2>
                     </div>
                     <p className="text-gray-500 max-w-3xl text-lg leading-relaxed">
                        {destinationInsights ? destinationInsights.summary : 'Discover amazing places and unforgettable experiences.'}
                     </p>
                     
                     {destinationInsights?.weatherTip && (
                         <div className="mt-4 inline-flex items-center gap-2 bg-yellow-50 text-yellow-700 px-4 py-2 rounded-lg text-sm font-medium border border-yellow-100">
                             <span>☀️</span> {destinationInsights.weatherTip}
                         </div>
                     )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
                    
                    {/* Sidebar Filters - Desktop (Hidden on Mobile) */}
                    <div className="hidden lg:block lg:col-span-1">
                        <FilterSidebar 
                            currentPrice={maxPrice}
                            onPriceChange={setMaxPrice}
                            selectedDurations={selectedDurations}
                            onDurationChange={handleDurationChange}
                            selectedCategories={selectedCategories}
                            onCategoryChange={handleCategoryChange}
                            selectedStatuses={selectedStatuses}
                            onStatusChange={handleStatusChange}
                            onReset={handleResetFilters}
                        />
                        
                        {/* Price Chart */}
                        {priceHistory.length > 0 && searchParams?.to && (
                            <PriceChart data={priceHistory} destination={searchParams.to} />
                        )}
                    </div>

                    {/* Mobile Filter Modal (Pop-up) */}
                    {isMobileFilterOpen && (
                        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 animate-fade-in">
                            <div className="bg-white w-full sm:max-w-md h-[85vh] sm:h-auto sm:max-h-[90vh] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fade-in-up">
                                <div className="flex justify-between items-center p-4 border-b border-gray-100">
                                    <h3 className="font-bold text-lg text-gray-900">Filter Pencarian</h3>
                                    <button 
                                        onClick={() => setIsMobileFilterOpen(false)}
                                        className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6L18 18" /></svg>
                                    </button>
                                </div>
                                <div className="overflow-y-auto p-4">
                                    <FilterSidebar 
                                        currentPrice={maxPrice}
                                        onPriceChange={setMaxPrice}
                                        selectedDurations={selectedDurations}
                                        onDurationChange={handleDurationChange}
                                        selectedCategories={selectedCategories}
                                        onCategoryChange={handleCategoryChange}
                                        selectedStatuses={selectedStatuses}
                                        onStatusChange={handleStatusChange}
                                        onReset={handleResetFilters}
                                    />
                                </div>
                                <div className="p-4 border-t border-gray-100 bg-gray-50">
                                     <button 
                                        onClick={() => setIsMobileFilterOpen(false)}
                                        className="w-full bg-sky-600 text-white font-bold py-3 rounded-xl shadow-md hover:bg-sky-700 transition-colors"
                                     >
                                        Terapkan Filter ({filteredFlights.length} Hasil)
                                     </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Results Grid */}
                    <div className="lg:col-span-3 space-y-6">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
                            <div>
                                <span className="font-bold text-gray-900">{filteredFlights.length} Paket Trip Ditemukan</span>
                                <div className="text-sm text-gray-500">Menampilkan hasil terbaik</div>
                            </div>
                            
                            {/* Mobile Filter Trigger Button */}
                            <button 
                                onClick={() => setIsMobileFilterOpen(true)}
                                className="lg:hidden w-full sm:w-auto flex items-center justify-center gap-2 bg-white border border-gray-200 text-sky-600 font-bold px-4 py-2.5 rounded-lg shadow-sm hover:bg-sky-50 transition-all"
                            >
                                <i className="ki-duotone ki-filter text-lg">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" /></svg>
                                </i>
                                Filter & Sort
                            </button>
                        </div>

                        {isSearching ? (
                            <>
                                <FlightSkeleton />
                                <FlightSkeleton />
                            </>
                        ) : filteredFlights.length > 0 ? (
                            filteredFlights.map((flight) => (
                                <FlightCard 
                                    key={flight.id} 
                                    flight={flight} 
                                    originCode="JKT" // Default origin
                                    destinationCode={searchParams?.to || "IDN"}
                                    searchParams={searchParams}
                                />
                            ))
                        ) : (
                            <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                <div className="text-6xl mb-4">🏝️</div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Trip package tidak ditemukan</h3>
                                <p className="text-gray-500 mb-6">Coba cari destinasi lain atau ubah filter pencarianmu.</p>
                                <button onClick={handleResetFilters} className="text-sky-600 font-bold hover:underline">Reset Filter</button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default Home;