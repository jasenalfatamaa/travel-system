import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDestinationImage, FALLBACK_IMAGE } from '../utils/imageDefaults';

interface Package {
  id: number;
  title: string;
  price: number;
  quota: number;
  filled: number;
  status: string;
  date: string;
  duration: string;
  imageUrl: string;
  activities: string[];
  includedPlaces: string[]; // Added: Destinations Included
  facilities: string[]; // Added: Benefits
  category: string; // Added: Trip Category
}

interface Booking {
  id: string;
  name: string;
  dest: string;
  date: string;
  pax: number;
  status: string; // Display status
  paymentStatus: string; // UNPAID, PENDING, APPROVED
  phone: string;
  total?: number;
}

interface Destination {
  id: number;
  name: string;
  imageUrl: string;
  status: string;
  price: number;
  tag: string;
  isVisible?: boolean;
}

// New Interface for Local Highlights
interface Highlight {
  city: string;
  summary: string;
  topAttractions: string[];
  activities: string[];
  weatherTip: string;
  duration: string;
  meetingPoint: string;
  facilities: string[];
}

interface PaymentSettings {
  qrisUrl: string;
  bankName: string;
  bankNumber: string;
  accountName: string;
  whatsapp: string;
}

// Helper: Validate Image URL
const validateImage = (url: string): Promise<boolean> => {
  if (!url) return Promise.resolve(true); // Allow empty, will use fallback
  if (!url.startsWith('https://')) return Promise.resolve(false); // Must be https

  return new Promise((resolve) => {
    const img = new Image();
    img.src = url;
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
  });
};

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  // Added 'highlights' to tabs
  const [activeTab, setActiveTab] = useState<'bookings' | 'packages' | 'destinations' | 'highlights' | 'payment'>('bookings');
  const [bookingFilter, setBookingFilter] = useState('ALL');
  
  // Booking Data State
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Payment Settings State
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    qrisUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SkyTravel_Payment_123',
    bankName: 'BCA',
    bankNumber: '1258-2525-2584',
    accountName: 'SPESSOLVE OPEN TRIP',
    whatsapp: '628123456789'
  });

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<Package | null>(null);

  // Add Trip Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newPackage, setNewPackage] = useState<Partial<Package>>({
    title: '',
    price: 0,
    quota: 20,
    filled: 0,
    status: 'Tersedia',
    date: new Date().toISOString().split('T')[0],
    duration: '3 Hari 2 Malam',
    imageUrl: '',
    activities: [],
    includedPlaces: [],
    facilities: [],
    category: 'Adventure'
  });

  // Destination State
  const [destinations, setDestinations] = useState<Destination[]>([
      { id: 1, name: 'Explore Labuan Bajo', imageUrl: getDestinationImage('Labuan Bajo'), status: 'Tersedia', price: 2500000, tag: 'Best Seller', isVisible: true },
      { id: 2, name: 'Magical Raja Ampat', imageUrl: getDestinationImage('Raja Ampat'), status: 'Tersedia', price: 5500000, tag: 'Premium', isVisible: true },
      { id: 3, name: 'Sumba Adventure', imageUrl: getDestinationImage('Sumba'), status: 'Tersedia', price: 3500000, tag: 'Exotic', isVisible: true },
      { id: 4, name: 'Bromo Midnight', imageUrl: getDestinationImage('Bromo'), status: 'Tersedia', price: 350000, tag: 'Popular', isVisible: true },
  ]);
  const [isDestModalOpen, setIsDestModalOpen] = useState(false);
  const [isEditDestModalOpen, setIsEditDestModalOpen] = useState(false);
  const [editingDestination, setEditingDestination] = useState<Destination | null>(null);
  const [newDestination, setNewDestination] = useState<Partial<Destination>>({
    name: '',
    imageUrl: '',
    status: 'Tersedia',
    price: 1500000,
    tag: 'Popular',
    isVisible: true
  });

  // Highlights State
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [isHighlightModalOpen, setIsHighlightModalOpen] = useState(false);
  const [editingHighlight, setEditingHighlight] = useState<Highlight | null>(null); // If null, adding new
  
  // Package Modal List Management States
  const [pkgTempIncluded, setPkgTempIncluded] = useState('');
  const [pkgTempActivity, setPkgTempActivity] = useState('');
  const [pkgTempFacility, setPkgTempFacility] = useState('');

  // Temporary Input States for Highlight Modal Lists (kept for future/highlights tab)
  const [tempAttraction, setTempAttraction] = useState('');
  const [tempActivity, setTempActivity] = useState('');
  const [tempFacility, setTempFacility] = useState('');

  // Package State - Initialized with RICH DATASET
  const [packages, setPackages] = useState<Package[]>([
      { 
        id: 1, 
        title: 'Explore Bali Package', 
        price: 1250000, 
        quota: 15, 
        filled: 8, 
        status: 'Tersedia', 
        date: '2024-08-15', 
        duration: '3 Hari 2 Malam', 
        imageUrl: getDestinationImage('Bali'),
        category: 'Beach & Island',
        includedPlaces: ['Tanah Lot', 'Nusa Penida', 'Monkey Forest Ubud', 'Kuta Beach'],
        facilities: ['Hotel Bintang 3', 'Transportasi AC', 'Tiket Masuk', 'Makan 7x', 'Guide Lokal'],
        activities: ['Sunset Watching', 'Snorkeling', 'Cultural Tour', 'Shopping']
      },
      { 
        id: 2, 
        title: 'Labuan Bajo Sailing Package', 
        price: 2500000, 
        quota: 20, 
        filled: 12, 
        status: 'Tersedia', 
        date: '2024-09-01', 
        duration: '3 Hari 2 Malam', 
        imageUrl: getDestinationImage('Labuan Bajo'),
        category: 'Sailing',
        includedPlaces: ['Pulau Padar', 'Pink Beach', 'Pulau Komodo', 'Manta Point'],
        facilities: ['Kapal Phinisi AC', 'Makan Fullboard', 'Alat Snorkeling', 'Dokumentasi Drone', 'Air Mineral'],
        activities: ['Trekking', 'Komodo Hunting', 'Snorkeling', 'Stargazing']
      },
      { 
        id: 3, 
        title: 'Bromo Sunrise Package', 
        price: 350000, 
        quota: 30, 
        filled: 25, 
        status: 'Tersedia', 
        date: '2024-08-20', 
        duration: '1 Hari (One Day)', 
        imageUrl: getDestinationImage('Bromo'),
        category: 'Adventure',
        includedPlaces: ['Penanjakan Sunrise', 'Kawah Bromo', 'Pasir Berbisik', 'Bukit Teletubbies'],
        facilities: ['Jeep 4x4', 'Tiket Masuk TNBTS', 'Driver as Guide', 'Dokumentasi Foto', 'Masker Debu'],
        activities: ['Sunrise Hunting', 'Jeep Adventure', 'Hiking', 'Photography']
      },
      {
        id: 4,
        title: "Sumba Adventure Package",
        price: 5250000,
        quota: 15,
        filled: 6,
        status: "Tersedia",
        date: "2024-09-15",
        duration: "4 Hari 3 Malam",
        imageUrl: getDestinationImage('Sumba'),
        category: "Adventure",
        includedPlaces: ["Pantai Walakiri", "Bukit Wairinding", "Kampung Ratenggaro", "Danau Weekuri"],
        facilities: ["Transportasi AC", "Resort Pinggir Pantai", "Makan 9x", "Dokumentasi Premium", "Tiket Masuk"],
        activities: ["Sunset hunting", "Cultural village tour", "Swimming", "Photography"],
      },
       {
        id: 5,
        title: "Raja Ampat Paradise Package",
        price: 6500000,
        quota: 12,
        filled: 4,
        status: "Tersedia",
        date: "2024-10-10",
        duration: "4 Hari 3 Malam",
        imageUrl: getDestinationImage('Raja Ampat'),
        category: "Diving",
        includedPlaces: ["Piaynemo", "Telaga Bintang", "Wayag", "Desa Arborek"],
        facilities: ["Speedboat Private", "Homestay/Resort", "Makan Fullboard", "Alat Snorkeling", "Guide Lokal"],
        activities: ["Island Hopping", "Snorkeling", "Hiking", "Bird Watching"],
      }
  ]);

  // Initialize Data from LocalStorage
  useEffect(() => {
    // Load Payment Settings
    const storedPayment = localStorage.getItem('skyTravel_paymentSettings');
    if (storedPayment) {
        try {
            setPaymentSettings(JSON.parse(storedPayment));
        } catch (e) {
            console.error("Error loading payment settings", e);
        }
    }

    try {
        const storedBookings = localStorage.getItem('skyTravel_bookings');
        if (storedBookings) {
            const parsed = JSON.parse(storedBookings);
            if (Array.isArray(parsed)) {
                // Ensure paymentStatus exists
                setBookings(parsed.map((b: any) => ({
                    ...b,
                    paymentStatus: b.paymentStatus || (b.status === 'Paid' ? 'APPROVED' : b.status === 'Pending' ? 'PENDING' : 'UNPAID')
                })));
            } else {
                setBookings([]);
            }
        }
    } catch (e) {
        console.error("Error loading bookings:", e);
        setBookings([]);
    }

    try {
        const savedPackages = localStorage.getItem('skyTravel_packages');
        if (savedPackages) {
             const parsed = JSON.parse(savedPackages);
             if (Array.isArray(parsed) && parsed.length > 0) {
                 setPackages(parsed.map((p: any) => ({
                     ...p,
                     activities: Array.isArray(p.activities) ? p.activities : [],
                     includedPlaces: Array.isArray(p.includedPlaces) ? p.includedPlaces : [],
                     facilities: Array.isArray(p.facilities) ? p.facilities : []
                 })));
             }
        }
    } catch (e) {}

  }, []);

  // Sync to LS
  useEffect(() => {
    localStorage.setItem('skyTravel_packages', JSON.stringify(packages));
  }, [packages]);


  // Package Handlers
  const handleDelete = (id: number) => { if (window.confirm('Delete package?')) setPackages(packages.filter(pkg => pkg.id !== id)); };
  
  const handleEditClick = (pkg: Package) => { setEditingPackage({ ...pkg }); setIsEditModalOpen(true); };
  
  const handleSaveEdit = async (e: React.FormEvent) => { 
      e.preventDefault(); 
      if (editingPackage) { 
          // Validate Image
          if (editingPackage.imageUrl && !(await validateImage(editingPackage.imageUrl))) {
              alert("Gambar tidak valid, gunakan link Unsplash/Pexels.");
              return;
          }

          setPackages(packages.map(p => p.id === editingPackage.id ? editingPackage : p)); 
          setIsEditModalOpen(false); 
      } 
  };
  
  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { 
      if (editingPackage) setEditingPackage({ ...editingPackage, [e.target.name]: e.target.value }); 
  };

  const handleSaveNewTrip = async (e: React.FormEvent) => { 
      e.preventDefault(); 
      
      // Validate Image
      if (newPackage.imageUrl && !(await validateImage(newPackage.imageUrl))) {
          alert("Gambar tidak valid, gunakan link Unsplash/Pexels.");
          return;
      }

      const newItem = { 
          ...newPackage, 
          id: Date.now(), 
          imageUrl: newPackage.imageUrl || getDestinationImage(newPackage.title || ''),
          // Ensure arrays are initialized if not provided
          includedPlaces: newPackage.includedPlaces || [],
          facilities: newPackage.facilities || [],
          activities: newPackage.activities || []
      } as Package;
      
      setPackages([...packages, newItem]); 
      setIsAddModalOpen(false); 
      setNewPackage({ title: '', price: 0, quota: 20, filled: 0, status: 'Tersedia', date: '', duration: '', imageUrl: '', activities: [], includedPlaces: [], facilities: [], category: 'Adventure' });
  };
  
  const handleAddChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setNewPackage({...newPackage, [e.target.name]: e.target.value});

  // Helper Functions for List Management (Included, Activities, Facilities)
  const addPkgItem = (type: 'included' | 'activity' | 'facility') => {
    const isEdit = isEditModalOpen;
    const target = isEdit ? editingPackage : newPackage;
    if (!target) return;

    let val = '';
    let field: keyof Package = 'includedPlaces'; 

    if (type === 'included') { val = pkgTempIncluded; field = 'includedPlaces'; }
    if (type === 'activity') { val = pkgTempActivity; field = 'activities'; }
    if (type === 'facility') { val = pkgTempFacility; field = 'facilities'; }

    if (!val.trim()) return;

    const currentList = (target[field] as string[]) || [];
    const updatedList = [...currentList, val];

    if (isEdit && editingPackage) {
        setEditingPackage({ ...editingPackage, [field]: updatedList });
    } else {
        setNewPackage({ ...newPackage, [field]: updatedList });
    }

    // Clear input
    if (type === 'included') setPkgTempIncluded('');
    if (type === 'activity') setPkgTempActivity('');
    if (type === 'facility') setPkgTempFacility('');
  };

  const removePkgItem = (type: 'included' | 'activity' | 'facility', index: number) => {
    const isEdit = isEditModalOpen;
    const target = isEdit ? editingPackage : newPackage;
    if (!target) return;

    let field: keyof Package = 'includedPlaces';
    if (type === 'included') field = 'includedPlaces';
    if (type === 'activity') field = 'activities';
    if (type === 'facility') field = 'facilities';

    const currentList = (target[field] as string[]) || [];
    const updatedList = currentList.filter((_, i) => i !== index);

    if (isEdit && editingPackage) {
        setEditingPackage({ ...editingPackage, [field]: updatedList });
    } else {
        setNewPackage({ ...newPackage, [field]: updatedList });
    }
  };
  
  const formatIDR = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);

  // Filter Bookings logic
  const filteredBookings = bookings.filter(b => {
    if (bookingFilter === 'ALL') return true;
    return b.paymentStatus === bookingFilter;
  });

  const handleApprovePayment = (bookingId: string) => {
      if (window.confirm("Approve pembayaran ini? Status akan berubah menjadi APPROVED.")) {
          const updatedBookings = bookings.map(b => 
              b.id === bookingId 
              ? { ...b, status: 'Paid', paymentStatus: 'APPROVED' } 
              : b
          );
          setBookings(updatedBookings);
      }
  };
  const getStatusBadge = (status: string) => {
      switch (status) {
          case 'APPROVED': return 'bg-green-100 text-green-700 border border-green-200';
          case 'PENDING': return 'bg-amber-100 text-amber-700 border border-amber-200';
          default: return 'bg-gray-100 text-gray-600 border border-gray-200';
      }
  };
  const handleDeleteDestination = (id: number) => { if (window.confirm('Delete destination?')) setDestinations(destinations.filter(d => d.id !== id)); };

  const currentModalPackage = isEditModalOpen ? editingPackage : newPackage;

  return (
    <div className="min-h-screen bg-[#F5F8FA] font-sans">
      {/* Top Navigation */}
      <div className="bg-white border-b border-gray-200 h-[70px] sticky top-0 z-30 px-4 sm:px-8 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-gray-900 rounded-lg flex items-center justify-center text-white">
                 <i className="ki-duotone ki-abstract-26 text-2xl"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path opacity="0.3" d="M22 12C22 17.5 17.5 22 12 22C6.5 22 2 17.5 2 12C2 6.5 6.5 2 12 2C17.5 2 22 6.5 22 12ZM12 7C10.3 7 9 8.3 9 10C9 11.7 10.3 13 12 13C13.7 13 15 11.7 15 10C15 8.3 13.7 7 12 7Z" fill="currentColor"/><path d="M12 22C14.6 22 17 21 18.7 19.4C17.9 16.9 15.2 15 12 15C8.8 15 6.09999 16.9 5.29999 19.4C6.99999 21 9.4 22 12 22Z" fill="currentColor"/></svg></i>
             </div>
             <h1 className="font-extrabold text-lg text-gray-900 tracking-tight">SkyTravel <span className="text-gray-400 font-medium">Admin</span></h1>
        </div>
        <div className="flex items-center gap-4">
             <button onClick={() => navigate('/')} className="hidden md:flex items-center gap-2 bg-white border border-gray-200 hover:border-sky-200 text-sky-600 hover:text-sky-700 px-4 py-2 rounded-lg font-bold text-sm transition-all shadow-sm mr-2 group">
                 <span className="group-hover:-translate-x-1 transition-transform">←</span> Kembali ke Beranda
             </button>
             <button onClick={() => navigate('/admin-login')} className="bg-red-50 hover:bg-red-100 text-red-600 p-2.5 rounded-lg transition-colors"><i className="ki-duotone ki-exit-right text-xl"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path opacity="0.3" d="M20.5543 4.37824L12.1798 2.02473C12.0626 1.99176 11.9376 1.99176 11.8203 2.02473L3.44572 4.37824C3.18118 4.45258 3 4.6807 3 4.93945V13.569C3 14.6914 3.48509 15.8404 4.4417 16.984C5.17231 17.8575 6.18314 18.7345 7.446 19.5909C9.56752 21.0295 11.6566 21.912 11.7445 21.9488C11.8258 21.9829 11.9129 22 12.0001 22C12.0872 22 12.1744 21.983 12.2557 21.9488C12.3435 21.912 14.4326 21.0295 16.5541 19.5909C17.8169 18.7345 18.8277 17.8575 19.5584 16.984C20.515 15.8404 21 14.6914 21 13.569V4.93945C21 4.6807 20.8189 4.45258 20.5543 4.37824Z" fill="currentColor"/><path d="M14.854 11.321C14.7568 11.2282 14.6388 11.1818 14.4998 11.1818H14.3333C14.1943 11.1818 14.0763 11.2282 13.979 11.321L12.354 12.879C12.2568 12.9718 12.1388 13.0182 12 13.0182C11.861 13.0182 11.743 12.9718 11.646 12.879L10.021 11.321C9.92375 11.2282 9.80575 11.1818 9.66675 11.1818H9.50025C9.36125 11.1818 9.24325 11.2282 9.14601 11.321C9.04876 11.4138 9.00018 11.527 9.00018 11.6606C9.00018 11.7942 9.04876 11.9074 9.14601 12.0002L11.146 13.9184C11.2432 14.0112 11.3612 14.0576 11.5002 14.0576C11.6392 14.0576 11.7572 14.0112 11.8545 13.9184L14.854 11.0416C14.9512 10.9488 14.9998 10.8356 14.9998 10.702C14.9998 10.5684 14.9512 10.4552 14.854 10.3624V11.321Z" fill="currentColor"/></svg></i></button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 animate-fade-in-up">
        {/* Main Content Area */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[500px]">
            {/* Tab Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex gap-8 overflow-x-auto">
                {['bookings', 'packages'].map(tab => (
                    <button 
                        key={tab} 
                        onClick={() => setActiveTab(tab as any)} 
                        className={`text-sm font-bold pb-4 -mb-4 border-b-2 transition-all capitalize ${activeTab === tab ? 'border-sky-600 text-sky-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="p-6">
                {activeTab === 'bookings' && (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-gray-100">
                                        <th className="pb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Order ID</th>
                                        <th className="pb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Customer</th>
                                        <th className="pb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Trip Detail</th>
                                        <th className="pb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                                        <th className="pb-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {filteredBookings.map((b) => (
                                        <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                                            <td className="py-4 font-bold text-gray-800">{b.id}</td>
                                            <td className="py-4"><span className="font-bold">{b.name}</span><br/><span className="text-xs text-gray-400">{b.phone}</span></td>
                                            <td className="py-4"><span className="font-semibold">{b.dest}</span><br/><span className="text-xs text-gray-500">{b.date} • {b.pax} Pax</span></td>
                                            <td className="py-4"><span className={`px-2 py-1 rounded text-[10px] font-bold ${getStatusBadge(b.paymentStatus)}`}>{b.paymentStatus}</span></td>
                                            <td className="py-4 text-right">
                                                 {b.paymentStatus === 'PENDING' && (
                                                    <button onClick={() => handleApprovePayment(b.id)} className="text-green-600 font-bold text-xs hover:underline">Approve</button>
                                                 )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {/* PACKAGES TAB */}
                {activeTab === 'packages' && (
                    <div className="animate-fade-in">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-gray-900">Manage Packages</h3>
                            <button onClick={() => setIsAddModalOpen(true)} className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md transition-all">+ Add Package</button>
                        </div>
                        <div className="overflow-x-auto">
                             <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-gray-100">
                                        <th className="pb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Title</th>
                                        <th className="pb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Category</th>
                                        <th className="pb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Price</th>
                                        <th className="pb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Quota</th>
                                        <th className="pb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Included</th>
                                        <th className="pb-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {packages.map(pkg => (
                                        <tr key={pkg.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                                            <td className="py-4 font-bold text-gray-800">{pkg.title}</td>
                                            <td className="py-4 text-sm text-gray-500">{pkg.category}</td>
                                            <td className="py-4 text-sm">{formatIDR(pkg.price)}</td>
                                            <td className="py-4 text-sm">{pkg.filled}/{pkg.quota}</td>
                                            <td className="py-4 text-sm text-gray-500">{(pkg.includedPlaces || []).length} Places</td>
                                            <td className="py-4 text-right">
                                                <button onClick={() => handleEditClick(pkg)} className="text-sky-600 hover:text-sky-800 font-bold text-xs mr-3">Edit</button>
                                                <button onClick={() => handleDelete(pkg.id)} className="text-red-500 hover:text-red-700 font-bold text-xs">Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                             </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* Edit/Add Package Modal */}
      {(isEditModalOpen || isAddModalOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
             <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
                 <h3 className="font-bold text-xl mb-4">{isEditModalOpen ? 'Edit Package' : 'Add New Package'}</h3>
                 <form onSubmit={isEditModalOpen ? handleSaveEdit : handleSaveNewTrip} className="space-y-4">
                     
                     {/* Basic Info */}
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="col-span-2">
                             <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Trip Title</label>
                             <input type="text" name="title" placeholder="Trip Title" className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm" value={isEditModalOpen ? editingPackage?.title : newPackage.title} onChange={isEditModalOpen ? handleEditChange : handleAddChange} required />
                        </div>
                        
                        <div>
                             <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Category</label>
                             <select name="category" className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm cursor-pointer" value={isEditModalOpen ? editingPackage?.category : newPackage.category} onChange={isEditModalOpen ? handleEditChange : handleAddChange}>
                                 <option value="Adventure">Adventure</option>
                                 <option value="Beach & Island">Beach & Island</option>
                                 <option value="Sailing">Sailing</option>
                                 <option value="Diving">Diving</option>
                                 <option value="Heritage & Culture">Heritage & Culture</option>
                                 <option value="Family Friendly">Family Friendly</option>
                             </select>
                        </div>
                        <div>
                             <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Price (IDR)</label>
                             <input type="number" name="price" placeholder="Price" className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm" value={isEditModalOpen ? editingPackage?.price : newPackage.price} onChange={isEditModalOpen ? handleEditChange : handleAddChange} required />
                        </div>
                        
                        <div>
                             <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Quota</label>
                             <input type="number" name="quota" placeholder="Quota" className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm" value={isEditModalOpen ? editingPackage?.quota : newPackage.quota} onChange={isEditModalOpen ? handleEditChange : handleAddChange} required />
                        </div>
                        <div>
                             <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Duration</label>
                             <input type="text" name="duration" placeholder="e.g. 3 Hari 2 Malam" className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm" value={isEditModalOpen ? editingPackage?.duration : newPackage.duration} onChange={isEditModalOpen ? handleEditChange : handleAddChange} required />
                        </div>
                        
                        <div className="col-span-2">
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Image URL</label>
                            <input type="text" name="imageUrl" placeholder="Image URL (Unsplash/Pexels)" className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm" value={isEditModalOpen ? editingPackage?.imageUrl : newPackage.imageUrl} onChange={isEditModalOpen ? handleEditChange : handleAddChange} />
                        </div>
                     </div>

                     <hr className="border-gray-100 my-4" />

                     {/* Included Destinations Editor */}
                     <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Included Destinations</label>
                        <div className="flex gap-2 mb-3">
                            <input 
                                type="text" 
                                value={pkgTempIncluded}
                                onChange={(e) => setPkgTempIncluded(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addPkgItem('included'))}
                                placeholder="Add destination (e.g. Pink Beach)"
                                className="flex-1 bg-white border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:border-sky-500"
                            />
                            <button type="button" onClick={() => addPkgItem('included')} className="bg-sky-600 text-white px-3 py-2 rounded font-bold text-xs hover:bg-sky-700">ADD</button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {(currentModalPackage?.includedPlaces || []).map((item, i) => (
                                <span key={i} className="bg-white border border-gray-200 px-2 py-1 rounded text-xs font-medium flex items-center gap-2 text-gray-700 shadow-sm">
                                    {item}
                                    <button type="button" onClick={() => removePkgItem('included', i)} className="text-red-400 hover:text-red-600 font-bold bg-gray-50 w-4 h-4 rounded-full flex items-center justify-center">×</button>
                                </span>
                            ))}
                            {(currentModalPackage?.includedPlaces || []).length === 0 && <span className="text-gray-400 text-xs italic">No destinations added.</span>}
                        </div>
                     </div>

                     {/* Activities Editor */}
                     <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Activities</label>
                        <div className="flex gap-2 mb-3">
                            <input 
                                type="text" 
                                value={pkgTempActivity}
                                onChange={(e) => setPkgTempActivity(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addPkgItem('activity'))}
                                placeholder="Add activity (e.g. Snorkeling)"
                                className="flex-1 bg-white border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:border-sky-500"
                            />
                            <button type="button" onClick={() => addPkgItem('activity')} className="bg-sky-600 text-white px-3 py-2 rounded font-bold text-xs hover:bg-sky-700">ADD</button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {(currentModalPackage?.activities || []).map((item, i) => (
                                <span key={i} className="bg-white border border-gray-200 px-2 py-1 rounded text-xs font-medium flex items-center gap-2 text-gray-700 shadow-sm">
                                    {item}
                                    <button type="button" onClick={() => removePkgItem('activity', i)} className="text-red-400 hover:text-red-600 font-bold bg-gray-50 w-4 h-4 rounded-full flex items-center justify-center">×</button>
                                </span>
                            ))}
                             {(currentModalPackage?.activities || []).length === 0 && <span className="text-gray-400 text-xs italic">No activities added.</span>}
                        </div>
                     </div>

                     {/* Facilities Editor */}
                     <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Benefits / Facilities</label>
                        <div className="flex gap-2 mb-3">
                            <input 
                                type="text" 
                                value={pkgTempFacility}
                                onChange={(e) => setPkgTempFacility(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addPkgItem('facility'))}
                                placeholder="Add benefit (e.g. Hotel AC)"
                                className="flex-1 bg-white border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:border-sky-500"
                            />
                            <button type="button" onClick={() => addPkgItem('facility')} className="bg-sky-600 text-white px-3 py-2 rounded font-bold text-xs hover:bg-sky-700">ADD</button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {(currentModalPackage?.facilities || []).map((item, i) => (
                                <span key={i} className="bg-white border border-gray-200 px-2 py-1 rounded text-xs font-medium flex items-center gap-2 text-gray-700 shadow-sm">
                                    {item}
                                    <button type="button" onClick={() => removePkgItem('facility', i)} className="text-red-400 hover:text-red-600 font-bold bg-gray-50 w-4 h-4 rounded-full flex items-center justify-center">×</button>
                                </span>
                            ))}
                             {(currentModalPackage?.facilities || []).length === 0 && <span className="text-gray-400 text-xs italic">No benefits added.</span>}
                        </div>
                     </div>

                     <div className="flex gap-2 justify-end mt-4 pt-4 border-t border-gray-100">
                         <button type="button" onClick={() => { setIsEditModalOpen(false); setIsAddModalOpen(false); }} className="px-4 py-2 bg-gray-100 rounded-lg text-gray-600 font-bold text-sm hover:bg-gray-200 transition-colors">Cancel</button>
                         <button type="submit" className="px-6 py-2 bg-sky-600 text-white rounded-lg font-bold text-sm hover:bg-sky-700 transition-colors shadow-md">Save Package</button>
                     </div>
                 </form>
             </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;