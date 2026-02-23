import React, { useState, useRef, useEffect } from 'react';
import { airports, Airport } from '../data/airports';

interface AirportAutocompleteProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  containerClassName?: string;
  name: string;
}

const AirportAutocomplete: React.FC<AirportAutocompleteProps> = ({
  label,
  value,
  onChange,
  placeholder,
  containerClassName = '',
  name
}) => {
  const [query, setQuery] = useState(value);
  const [isOpen, setIsOpen] = useState(false);
  const [filteredAirports, setFilteredAirports] = useState<Airport[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Update internal query when prop value changes (e.g. from swap button)
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Handle outside click to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        // If user leaves field without selecting, we keep the text they typed
        // Optionally, you could revert to empty if it's not a valid selection
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [wrapperRef]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputVal = e.target.value;
    setQuery(inputVal);
    onChange(inputVal); // Propagate changes to parent form state

    if (inputVal.length > 0) {
      const filtered = airports.filter(airport => 
        airport.city.toLowerCase().includes(inputVal.toLowerCase()) ||
        airport.code.toLowerCase().includes(inputVal.toLowerCase()) ||
        airport.country.toLowerCase().includes(inputVal.toLowerCase())
      );
      setFilteredAirports(filtered);
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  const handleSelectAirport = (airport: Airport) => {
    const formattedValue = `${airport.city} (${airport.code})`;
    setQuery(formattedValue);
    onChange(formattedValue);
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className={`relative flex-1 group ${containerClassName}`}>
      <div className="h-full px-4 py-2 flex flex-col justify-center relative z-10 cursor-text">
         <label className="text-xs font-bold text-gray-500 mb-0.5 truncate select-none">{label}</label>
         <input
            type="text"
            name={name}
            value={query}
            onChange={handleInputChange}
            onFocus={() => {
                if(query.length > 0) setIsOpen(true);
            }}
            placeholder={placeholder}
            className="block w-full border-0 p-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 text-base font-bold bg-transparent truncate outline-none"
            autoComplete="off"
            required
          />
      </div>

      {/* Modern Dropdown */}
      {isOpen && filteredAirports.length > 0 && (
        <div className="absolute top-[105%] left-0 w-full min-w-[300px] bg-white rounded-lg shadow-2xl border border-gray-100 z-50 overflow-hidden animate-fade-in-up">
            <div className="max-h-[300px] overflow-y-auto">
                <div className="px-3 py-2 text-xs font-semibold text-gray-400 bg-gray-50 border-b border-gray-100 uppercase tracking-wider">
                    Suggestions
                </div>
                {filteredAirports.map((airport) => (
                    <div 
                        key={airport.code}
                        onClick={() => handleSelectAirport(airport)}
                        className="px-4 py-3 hover:bg-sky-50 cursor-pointer border-b border-gray-50 last:border-0 transition-colors flex items-center justify-between group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 group-hover:bg-sky-100 group-hover:text-sky-600 transition-colors">
                                <span className="text-sm">✈️</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-gray-900">{airport.city}, {airport.country}</span>
                                <span className="text-xs text-gray-500">{airport.name}</span>
                            </div>
                        </div>
                        <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded group-hover:bg-sky-100 group-hover:text-sky-700">
                            {airport.code}
                        </span>
                    </div>
                ))}
            </div>
        </div>
      )}
    </div>
  );
};

export default AirportAutocomplete;