import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // Handle scroll for sticky behavior
  useEffect(() => {
    const handleScroll = () => {
      // Metronic usually triggers sticky state after a small scroll
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Optional: Close mobile menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node) && 
          !(event.target as HTMLElement).closest('button')) {
         setIsMobileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [mobileMenuRef]);

  const handleNavigation = (path: string, sectionId?: string) => {
    setIsMobileMenuOpen(false);
    const targetHash = sectionId ? `#${sectionId}` : '';
    const fullPath = path + targetHash;

    // Navigate to path (updates history). 
    // App.tsx <ScrollToTop> handles the actual scrolling.
    navigate(fullPath);

    // Fallback: If we are already on the page/hash, force scroll manually 
    // because navigate won't trigger location change effect if path is identical.
    if (location.pathname === path && location.hash === targetHash) {
       if (sectionId) {
          const element = document.getElementById(sectionId);
          if (element) {
             const headerOffset = 90;
             const elementPosition = element.getBoundingClientRect().top;
             const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
             window.scrollTo({ top: offsetPosition, behavior: "smooth" });
          }
       } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
       }
    }
  };

  return (
    <nav 
      className={`bg-white border-b border-gray-200 sticky top-0 z-50 transition-all duration-300 ease-in-out ${
        isScrolled ? 'shadow-lg py-0 h-[70px]' : 'shadow-sm py-0 h-[80px]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        {/* Main Layout: Justify Between pushes Logo to left and Actions to right */}
        <div className="flex justify-between items-center h-full">
          
          {/* Left: Logo & Brand */}
          <div className="flex items-center gap-4">
            <div 
                onClick={() => handleNavigation('/')}
                className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-10 h-10 bg-sky-600 rounded-lg flex items-center justify-center text-white shadow-md shadow-sky-200 group-hover:scale-105 transition-transform duration-200">
                  <i className="ki-duotone ki-compass text-2xl">
                     <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z" fill="currentColor" fillOpacity="0.3"/>
                        <path d="M14.5 9.5L9.5 14.5M14.5 9.5L12 16L9.5 14.5M14.5 9.5L16 12L9.5 14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                     </svg>
                  </i>
              </div>
              <span className="font-extrabold text-2xl text-gray-900 tracking-tight">SkyTravel</span>
            </div>
          </div>

          {/* Center: Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-6">
            <button onClick={() => handleNavigation('/')} className="text-sm font-bold text-gray-500 hover:text-sky-600 transition-colors">Beranda</button>
            <button onClick={() => handleNavigation('/', 'destinations-grid')} className="text-sm font-bold text-gray-500 hover:text-sky-600 transition-colors">Destinasi</button>
            <button onClick={() => handleNavigation('/', 'search-form-container')} className="text-sm font-bold text-gray-500 hover:text-sky-600 transition-colors">Booking Instan</button>
            <button onClick={() => handleNavigation('/', 'payment-methods')} className="text-sm font-bold text-gray-500 hover:text-sky-600 transition-colors">Cara Bayar</button>
            <button onClick={() => handleNavigation('/', 'gallery')} className="text-sm font-bold text-gray-500 hover:text-sky-600 transition-colors">Galeri</button>
            <button onClick={() => handleNavigation('/', 'faq')} className="text-sm font-bold text-gray-500 hover:text-sky-600 transition-colors">FAQ</button>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">
             {/* Language/Currency (Desktop) */}
             <button className="hidden lg:flex items-center justify-center w-9 h-9 rounded-lg text-gray-500 font-bold text-xs hover:bg-gray-100 hover:text-sky-600 transition-all uppercase">
                ID
             </button>

             {/* Hamburger Toggle (Mobile Only) */}
             <button 
                className="lg:hidden flex items-center justify-center w-10 h-10 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-sky-600 transition-colors"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
             >
                <i className="ki-duotone ki-abstract-14 text-2xl">
                    {isMobileMenuOpen ? (
                        /* Close Icon */
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path opacity="0.3" d="M6 18L18 6M6 6L18 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M6 6L18 18M6 18L18 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    ) : (
                        /* Hamburger Icon */
                         <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M21 7H3C2.4 7 2 6.6 2 6V4C2 3.4 2.4 3 3 3H21C21.6 3 22 3.4 22 4V6C22 6.6 21.6 7 21 7Z" fill="currentColor"/>
                            <path opacity="0.3" d="M21 14H3C2.4 14 2 13.6 2 13V11C2 10.4 2.4 10 3 10H21C21.6 10 22 10.4 22 11V13C22 13.6 21.6 14 21 14ZM22 20V18C22 17.4 21.6 17 21 17H3C2.4 17 2 17.4 2 18V20C2 20.6 2.4 21 3 21H21C21.6 21 22 20.6 22 20Z" fill="currentColor"/>
                        </svg>
                    )}
                </i>
             </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Container */}
      {isMobileMenuOpen && (
        <div ref={mobileMenuRef} className="lg:hidden bg-white border-t border-gray-200 absolute top-[100%] left-0 w-full shadow-lg z-40 animate-fade-in-up max-h-[90vh] overflow-y-auto">
            <div className="flex flex-col p-4 space-y-2">
                <button onClick={() => handleNavigation('/')} className="text-left px-4 py-3 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50 hover:text-sky-600 transition-colors">Beranda</button>
                <button onClick={() => handleNavigation('/', 'destinations-grid')} className="text-left px-4 py-3 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50 hover:text-sky-600 transition-colors">Destinasi</button>
                <button onClick={() => handleNavigation('/', 'search-form-container')} className="text-left px-4 py-3 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50 hover:text-sky-600 transition-colors">Booking Instan</button>
                <button onClick={() => handleNavigation('/', 'payment-methods')} className="text-left px-4 py-3 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50 hover:text-sky-600 transition-colors">Cara Bayar</button>
                <button onClick={() => handleNavigation('/', 'gallery')} className="text-left px-4 py-3 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50 hover:text-sky-600 transition-colors">Galeri</button>
                <button onClick={() => handleNavigation('/', 'faq')} className="text-left px-4 py-3 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50 hover:text-sky-600 transition-colors">FAQ</button>
                <div className="border-t border-gray-100 my-2"></div>
                <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50 hover:text-sky-600 transition-colors">
                    <span className="w-6 flex justify-center text-lg">🌐</span>
                    Bahasa (ID)
                </a>
            </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;