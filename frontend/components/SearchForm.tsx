import React, { useState, useEffect } from 'react';
import { SearchParams } from '../types';
import AirportAutocomplete from './AirportAutocomplete';

interface SearchFormProps {
  onSearch: (params: SearchParams) => void;
  isSearching: boolean;
  initialDestination?: string;
}

type TripType = 'open-trip' | 'private-trip' | 'honeymoon';

const SearchForm: React.FC<SearchFormProps> = ({ onSearch, isSearching, initialDestination }) => {
  const [tripType, setTripType] = useState<TripType>('open-trip');
  const [error, setError] = useState<string | null>(null);
  
  // Mapped State for Open Trip:
  // to -> Destinasi
  // departDate -> Tanggal Berangkat
  // cabinClass -> Durasi Trip (3H2M, etc)
  // passengers -> Jumlah Peserta
  const [params, setParams] = useState<SearchParams>({
    from: 'Indonesia', // Default hidden field
    to: '',
    departDate: new Date().toISOString().split('T')[0],
    returnDate: '',
    passengers: 1,
    cabinClass: '3 Hari 2 Malam' // Default Duration
  });

  // Watch for external destination updates (e.g. from Popular Destinations)
  useEffect(() => {
    if (initialDestination) {
      setParams(prev => ({ ...prev, to: initialDestination }));
    }
  }, [initialDestination]);

  // Handler for standard inputs
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setParams(prev => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  // Handler for Autocomplete
  const handleLocationChange = (name: 'from' | 'to', value: string) => {
      setParams(prev => ({ ...prev, [name]: value }));
      if (error) setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!params.to) {
        setError("Mohon pilih destinasi tujuan.");
        return;
    }
    onSearch(params);
  };

  return (
    <div id="search-form-container" className="bg-white p-5 sm:p-8 rounded-2xl shadow-lg max-w-6xl mx-auto -mt-16 sm:-mt-24 lg:-mt-32 relative z-10 font-sans text-left border border-gray-100 transition-all duration-300">
      
      {/* Form Title */}
      <div className="flex items-center gap-3 mb-6 sm:mb-8 border-b border-gray-100 pb-4">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-sky-50 flex items-center justify-center text-sky-600">
             <i className="ki-duotone ki-airplane text-lg sm:text-xl">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12.0001 2.25C17.3849 2.25 21.7501 6.61522 21.7501 12C21.7501 17.3848 17.3849 21.75 12.0001 21.75C6.61532 21.75 2.25009 17.3848 2.25009 12C2.25009 6.61522 6.61532 2.25 12.0001 2.25Z" fill="currentColor" opacity="0.1"/><path d="M12.0001 16.5C14.4854 16.5 16.5001 14.4853 16.5001 12C16.5001 9.51472 14.4854 7.5 12.0001 7.5C9.51481 7.5 7.50009 9.51472 7.50009 12C7.50009 14.4853 9.51481 16.5 12.0001 16.5Z" fill="currentColor"/></svg>
             </i>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">Cari Open Trip</h2>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5 sm:gap-6 animate-fade-in">
        
        {/* OPEN TRIP FORM */}
        <div className="animate-fade-in space-y-4 sm:space-y-5">
            {/* Trip Type & Passenger Selection */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex flex-wrap gap-4 sm:gap-6 text-gray-700 text-xs sm:text-sm font-semibold w-full sm:w-auto">
                    <label className="flex items-center gap-2 cursor-pointer hover:text-sky-600 transition-colors select-none">
                        <input 
                            type="radio" 
                            name="tripType" 
                            checked={tripType === 'open-trip'}
                            onChange={() => setTripType('open-trip')}
                            className="w-4 h-4 text-sky-600 focus:ring-sky-500 border-gray-300" 
                        />
                        <span>Open Trip</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer hover:text-sky-600 transition-colors select-none">
                        <input 
                            type="radio" 
                            name="tripType" 
                            checked={tripType === 'private-trip'}
                            onChange={() => setTripType('private-trip')}
                            className="w-4 h-4 text-sky-600 focus:ring-sky-500 border-gray-300" 
                        />
                        <span>Private Trip</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer hover:text-sky-600 transition-colors select-none">
                        <input 
                            type="radio" 
                            name="tripType" 
                            checked={tripType === 'honeymoon'}
                            onChange={() => setTripType('honeymoon')}
                            className="w-4 h-4 text-sky-600 focus:ring-sky-500 border-gray-300" 
                        />
                        <span>Honeymoon</span>
                    </label>
                </div>

                {/* Jumlah Peserta Input */}
                <div className="relative group w-full sm:w-auto">
                        <div className="flex items-center justify-between sm:justify-start gap-2 text-gray-700 text-sm font-bold cursor-pointer hover:bg-gray-100 px-3 py-2 rounded-md transition-colors select-none border border-gray-200 sm:border-transparent hover:border-gray-200">
                        <div className="flex items-center gap-2">
                            <i className="ki-duotone ki-user text-gray-500">
                                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4"><path d="M12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7C16 9.20914 14.2091 11 12 11Z" fill="currentColor"/><path d="M12 14C5.92487 14 1 15.7909 1 18V21H23V18C23 15.7909 18.0751 14 12 14Z" fill="currentColor" opacity="0.3"/></svg>
                            </i>
                            <select 
                                name="passengers" 
                                value={params.passengers}
                                onChange={handleChange}
                                className="bg-transparent outline-none cursor-pointer appearance-none pr-4"
                            >
                                <option value={1}>1 Peserta</option>
                                <option value={2}>2 Peserta</option>
                                <option value={3}>3 Peserta</option>
                                <option value={4}>4 Peserta</option>
                                <option value={5}>5+ Peserta</option>
                            </select>
                        </div>
                        <span className="text-gray-400 text-xs pointer-events-none">▼</span> 
                    </div>
                </div>
            </div>

            {/* Main Search Inputs Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-2">
                
                {/* Destinasi */}
                <div className="lg:col-span-5">
                    <AirportAutocomplete 
                        label="Destinasi"
                        name="to"
                        value={params.to}
                        onChange={(val) => handleLocationChange('to', val)}
                        placeholder="Mau kemana? (e.g. Bali)"
                        containerClassName="bg-gray-50 rounded-lg border border-gray-200 hover:border-gray-300 focus-within:border-sky-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-sky-100 transition-all h-[60px] sm:h-[70px]"
                    />
                </div>

                {/* Durasi Trip */}
                <div className="lg:col-span-3">
                        <div className="h-full px-4 py-2 flex flex-col justify-center bg-gray-50 rounded-lg border border-gray-200 hover:border-gray-300 focus-within:border-sky-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-sky-100 transition-all h-[60px] sm:h-[70px] relative">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-0.5">Durasi Trip</label>
                            <select
                            name="cabinClass" // using cabinClass to store duration to match types.ts
                            value={params.cabinClass}
                            onChange={handleChange}
                            className="block w-full border-0 p-0 text-gray-900 bg-transparent font-bold focus:ring-0 text-base outline-none cursor-pointer appearance-none"
                            >
                            <option>1 Hari (One Day)</option>
                            <option>2 Hari 1 Malam</option>
                            <option>3 Hari 2 Malam</option>
                            <option>4 Hari 3 Malam</option>
                            <option>5+ Hari</option>
                            </select>
                        </div>
                </div>

                {/* Tanggal Berangkat */}
                <div className="lg:col-span-4">
                    <div className="bg-gray-50 rounded-lg border border-gray-200 hover:border-gray-300 focus-within:border-sky-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-sky-100 transition-all h-[60px] sm:h-[70px] px-4 py-2 flex flex-col justify-center cursor-pointer">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Tanggal Berangkat</label>
                        <input
                            type="date"
                            name="departDate"
                            value={params.departDate}
                            onChange={handleChange}
                            className="block w-full border-0 p-0 text-gray-900 bg-transparent font-bold focus:ring-0 text-base outline-none cursor-pointer"
                        />
                    </div>
                </div>
            </div>

            {/* Error Message Display */}
            {error && (
                <div className="bg-red-50 text-red-600 text-sm font-semibold px-4 py-3 rounded-lg border border-red-100 flex items-center gap-2 animate-fade-in-up">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 flex-shrink-0">
                        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z" clipRule="evenodd" />
                    </svg>
                    {error}
                </div>
            )}

            {/* Footer Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mt-2">
                <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-start">
                    <label className="flex items-center gap-3 text-gray-600 text-sm font-medium cursor-pointer group select-none hover:text-sky-600 transition-colors">
                            <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-sky-600 focus:ring-sky-500 cursor-pointer" />
                            <span>Destinasi populer</span>
                    </label>
                    <label className="flex items-center gap-3 text-gray-600 text-sm font-medium cursor-pointer group select-none hover:text-sky-600 transition-colors">
                            <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-sky-600 focus:ring-sky-500 cursor-pointer" />
                            <span>Termasuk dokumentasi</span>
                    </label>
                </div>

                <button
                    type="submit"
                    disabled={isSearching}
                    className="w-full sm:w-auto bg-sky-600 hover:bg-sky-700 text-white text-lg font-bold py-3.5 px-10 rounded-lg shadow-md hover:shadow-lg transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                    {isSearching ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            Mencari...
                        </>
                    ) : (
                        <>
                            Cari Open Trip 
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                            </svg>
                        </>
                    )}
                </button>
            </div>
        </div>

      </form>
    </div>
  );
};

export default SearchForm;