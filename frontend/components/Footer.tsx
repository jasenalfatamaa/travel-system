import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Footer: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigation = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    
    // Determine target path
    let targetPath = '/';
    if (sectionId !== 'root') {
        targetPath = `/#${sectionId}`;
    }

    // Use navigate to update history and trigger App's ScrollToTop
    navigate(targetPath);

    // Fallback: If we are already on the URL, force manual scroll
    const currentHash = sectionId === 'root' ? '' : `#${sectionId}`;
    if (location.pathname === '/' && location.hash === currentHash) {
         if (sectionId === 'root') {
             window.scrollTo({ top: 0, behavior: "smooth" });
         } else {
             const element = document.getElementById(sectionId);
             if (element) {
                 const headerOffset = 100; 
                 const elementPosition = element.getBoundingClientRect().top;
                 const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                 window.scrollTo({ top: offsetPosition, behavior: "smooth" });
             }
         }
    }
  };

  return (
    <footer className="bg-white pt-20 pb-10 border-t border-gray-200 mt-auto font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          {/* Brand Column */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-sky-600 rounded-lg flex items-center justify-center text-white shadow-md shadow-sky-200">
                  <i className="ki-duotone ki-compass text-2xl">
                     <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z" fill="currentColor" fillOpacity="0.3"/>
                        <path d="M14.5 9.5L9.5 14.5M14.5 9.5L12 16L9.5 14.5M14.5 9.5L16 12L9.5 14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                     </svg>
                  </i>
              </div>
              <span className="font-extrabold text-2xl text-gray-900 tracking-tight">SkyTravel</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed">
              Platform Open Trip #1 di Indonesia. <br/>
              Jelajahi keindahan nusantara dengan harga terjangkau dan pengalaman tak terlupakan.
            </p>
            <div className="flex gap-4">
               {/* Social Icons */}
               {['facebook', 'twitter', 'instagram', 'linkedin'].map((social) => (
                   <a href="/" key={social} onClick={(e) => e.preventDefault()} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-sky-100 hover:text-sky-600 transition-all">
                       <span className="capitalize font-bold text-xs">{social[0]}</span>
                   </a>
               ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-gray-900 text-lg mb-6">Jelajahi</h4>
            <ul className="space-y-4">
              <li>
                <a href="/#destinations-grid" onClick={(e) => handleNavigation(e, 'destinations-grid')} className="text-gray-500 hover:text-sky-600 text-sm font-medium transition-colors flex items-center gap-2 group">
                   <span className="w-1.5 h-1.5 rounded-full bg-gray-300 group-hover:bg-sky-600 transition-colors"></span>
                   Destinasi Populer
                </a>
              </li>
              <li>
                <a href="/#search-form-container" onClick={(e) => handleNavigation(e, 'search-form-container')} className="text-gray-500 hover:text-sky-600 text-sm font-medium transition-colors flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300 group-hover:bg-sky-600 transition-colors"></span>
                    Jadwal Open Trip
                </a>
              </li>
              <li>
                <a href="/#gallery" onClick={(e) => handleNavigation(e, 'gallery')} className="text-gray-500 hover:text-sky-600 text-sm font-medium transition-colors flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300 group-hover:bg-sky-600 transition-colors"></span>
                    Galeri Perjalanan
                </a>
              </li>
              <li>
                 <a href="/" onClick={(e) => handleNavigation(e, 'root')} className="text-gray-500 hover:text-sky-600 text-sm font-medium transition-colors flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300 group-hover:bg-sky-600 transition-colors"></span>
                    Testimoni
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-bold text-gray-900 text-lg mb-6">Bantuan</h4>
            <ul className="space-y-4">
               <li>
                <a href="/#payment-methods" onClick={(e) => handleNavigation(e, 'payment-methods')} className="text-gray-500 hover:text-sky-600 text-sm font-medium transition-colors flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300 group-hover:bg-sky-600 transition-colors"></span>
                    Cara Pembayaran
                </a>
              </li>
              <li>
                <a href="/#search-form-container" onClick={(e) => handleNavigation(e, 'search-form-container')} className="text-gray-500 hover:text-sky-600 text-sm font-medium transition-colors flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300 group-hover:bg-sky-600 transition-colors"></span>
                    Cara Booking
                </a>
              </li>
              <li>
                <a href="/#faq" onClick={(e) => handleNavigation(e, 'faq')} className="text-gray-500 hover:text-sky-600 text-sm font-medium transition-colors flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300 group-hover:bg-sky-600 transition-colors"></span>
                    FAQ
                </a>
              </li>
              <li>
                <a href="/" onClick={(e) => handleNavigation(e, 'root')} className="text-gray-500 hover:text-sky-600 text-sm font-medium transition-colors flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300 group-hover:bg-sky-600 transition-colors"></span>
                    Kebijakan Privasi
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Admin */}
          <div>
            <h4 className="font-bold text-gray-900 text-lg mb-6">Hubungi Kami</h4>
            <div className="space-y-4">
               <a 
                href="https://wa.me/628123456789?text=Halo%20Admin%20SkyTravel,%20saya%20butuh%20bantuan." 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-sky-50 border border-sky-100 group hover:bg-sky-100 transition-colors cursor-pointer"
               >
                   <div className="w-10 h-10 rounded-full bg-sky-100 group-hover:bg-white text-sky-600 flex items-center justify-center transition-colors">
                       <i className="ki-duotone ki-whatsapp text-xl">
                          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5"><path d="M12 2C6.5 2 2 6.5 2 12C2 13.9 2.5 15.7 3.5 17.2L2 22L6.8 20.5C8.3 21.5 10.1 22 12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2Z" fill="currentColor" opacity="0.3"/></svg>
                       </i>
                   </div>
                   <div>
                       <span className="block text-xs font-bold text-sky-600 uppercase tracking-wide">Chat WhatsApp</span>
                       <span className="block text-sm font-bold text-gray-900">+62 812 3456 789</span>
                   </div>
               </a>
               
               <div className="pt-4 mt-4 border-t border-gray-100">
                   <Link to="/admin-login" className="flex items-center gap-2 text-gray-400 hover:text-sky-600 text-sm font-bold transition-colors group w-fit">
                       <i className="ki-duotone ki-lock text-lg group-hover:text-sky-600">
                           <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4"><path opacity="0.3" d="M20 10H4C2.89543 10 2 10.8954 2 12V20C2 21.1046 2.89543 22 4 22H20C21.1046 22 22 21.1046 22 20V12C22 10.8954 21.1046 10 20 10Z" fill="currentColor"/><path d="M16 10H8V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V10Z" fill="currentColor"/></svg>
                       </i>
                       Admin Login
                   </Link>
               </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm font-medium text-center md:text-left">
                &copy; {new Date().getFullYear()} SkyTravel Indonesia. All rights reserved.
            </p>
            <div className="flex gap-6">
                <span className="text-gray-400 text-sm font-medium">Made with ❤️ in Jakarta</span>
            </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;