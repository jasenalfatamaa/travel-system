import React, { useState, useEffect } from 'react';
import { FALLBACK_IMAGE } from '../utils/imageDefaults';

const heroImages = [
  "https://images.unsplash.com/photo-1516690561799-46d8f74f9dab?auto=format&fit=crop&w=2070&q=80", // Raja Ampat
  "https://images.unsplash.com/photo-1571286427827-775677864459?auto=format&fit=crop&w=2070&q=80", // Sumba Coast
  "https://images.unsplash.com/photo-1505993597083-d3d22d535034?auto=format&fit=crop&w=2070&q=80", // Bromo landscape
  "https://images.unsplash.com/photo-1596423736746-b63690d5543b?auto=format&fit=crop&w=2070&q=80"  // Komodo
];

const Hero: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % heroImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_IMAGE;
  };

  const scrollToSearch = () => {
      const searchElement = document.getElementById('search-form-container');
      if (searchElement) {
          searchElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
  };

  return (
    <div className="relative h-[550px] sm:h-[600px] lg:h-[650px] overflow-hidden bg-gray-900 rounded-b-[2rem] sm:rounded-b-[3rem] shadow-2xl z-0 group">
      {/* Background Image Slider with Ken Burns Effect */}
      {heroImages.map((image, index) => (
        <div 
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
             <img 
                src={image}
                alt={`Destinasi ${index + 1}`}
                onError={handleImageError}
                className={`w-full h-full object-cover object-center transform transition-transform duration-[7000ms] ease-out ${
                    index === currentIndex ? 'scale-110' : 'scale-100'
                }`}
             />
        </div>
      ))}
      
      {/* Premium Gradient Overlay */}
      <div className="absolute inset-0 z-20 bg-black/30"></div>
      <div className="absolute inset-0 z-20 bg-gradient-to-t from-gray-900/90 via-transparent to-black/20"></div>
      
      {/* Content Overlay */}
      <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center text-center h-full pb-16 sm:pb-24">
        <div className="animate-fade-in-up w-full">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-6 sm:mb-8 shadow-lg select-none">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-sky-400 animate-pulse"></span>
                The #1 Travel Platform
            </span>
            <h1 className="text-3xl sm:text-5xl md:text-7xl font-black tracking-tight text-white mb-4 sm:mb-6 drop-shadow-2xl leading-tight px-2 sm:px-0">
            Explore the beauty of <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-200 via-white to-sky-200">Indonesia.</span>
            </h1>
            <p className="mt-2 sm:mt-4 max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-gray-100 font-medium drop-shadow-lg leading-relaxed opacity-90 mb-6 sm:mb-8 px-4 sm:px-0">
            Dari Sabang sampai Merauke. Temukan Open Trip terbaik.<br className="hidden sm:block"/>
            Jelajahi ribuan pulau bersama SkyTravel Indonesia.
            </p>
            
            {/* Added CTA Button */}
            <button 
                onClick={scrollToSearch}
                className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 px-6 sm:py-3.5 sm:px-8 rounded-full shadow-lg shadow-sky-600/30 hover:shadow-sky-600/50 transition-all transform hover:-translate-y-1 active:scale-95 flex items-center gap-2 mx-auto text-sm sm:text-base"
            >
                Cari Trip Sekarang
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
            </button>
        </div>

        {/* Slider Indicators */}
        <div className="absolute bottom-10 sm:bottom-16 flex gap-3 z-30">
            {heroImages.map((_, index) => (
            <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`h-1.5 rounded-full transition-all duration-500 ease-out ${
                index === currentIndex
                    ? 'bg-white w-8 sm:w-10 shadow-[0_0_10px_rgba(255,255,255,0.5)]'
                    : 'bg-white/20 w-2 hover:bg-white/40'
                }`}
                aria-label={`Go to slide ${index + 1}`}
            />
            ))}
        </div>
      </div>
    </div>
  );
};

export default Hero;