import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './components/Home';
import BookingPage from './components/BookingPage';
import SuccessPage from './components/SuccessPage';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import Footer from './components/Footer';
import { FALLBACK_IMAGE } from './utils/imageDefaults';

// Component to handle scrolling on navigation
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const scrollTo = () => {
        if (hash) {
            const id = hash.replace('#', '');
            const element = document.getElementById(id);
            if (element) {
                const headerOffset = 90;
                const elementPosition = element.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({ top: offsetPosition, behavior: "smooth" });
            }
        } else {
            // Only scroll to top if not a hash link
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    // Attempt scroll immediately and after short delays to ensure content is rendered
    scrollTo();
    const t1 = setTimeout(scrollTo, 100);
    const t2 = setTimeout(scrollTo, 500);

    return () => {
        clearTimeout(t1);
        clearTimeout(t2);
    };
  }, [pathname, hash]);

  return null;
};

const App: React.FC = () => {
  // Global Image Protection System
  useEffect(() => {
    // Strategy 1: Event Capture for real-time failures
    const handleImageError = (event: Event) => {
      const img = event.target as HTMLImageElement;
      // Check if the target is an image element
      if (img && img.tagName === 'IMG' && img.src !== FALLBACK_IMAGE) {
        // console.warn(`Global Handler: Image failed ${img.src}`);
        img.src = FALLBACK_IMAGE;
        img.onerror = null; // Remove local handlers to prevent loops
      }
    };

    // Strategy 2: DOM Scan for silent failures (already rendered broken images)
    const scanImages = () => {
      const images = document.querySelectorAll('img');
      images.forEach((img) => {
        // If image is done loading but has no width, it is broken
        if (img.complete && img.naturalWidth === 0 && img.src !== FALLBACK_IMAGE) {
          img.src = FALLBACK_IMAGE;
        }
      });
    };

    // Attach Capture Listener (True = Capture Phase)
    window.addEventListener('error', handleImageError, true);

    // Run Scan immediately and periodically to catch dynamic content
    scanImages();
    const intervalId = setInterval(scanImages, 3000);

    return () => {
      window.removeEventListener('error', handleImageError, true);
      clearInterval(intervalId);
    };
  }, []);

  return (
    <HashRouter>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col">
        {/* Navbar is rendered conditionally or globally. 
            For admin login/dashboard, we might ideally hide it.
            For this request, we keep structure simple and separate admin routes. */}
        <Routes>
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="*" element={
            <>
                <Navbar />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/book" element={<BookingPage />} />
                    <Route path="/success" element={<SuccessPage />} />
                </Routes>
                <Footer />
            </>
          } />
        </Routes>
      </div>
    </HashRouter>
  );
};

export default App;