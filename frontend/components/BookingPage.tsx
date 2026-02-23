import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Flight, SearchParams } from '../types';
import { formatIDR } from '../utils/formatters';
import { FALLBACK_IMAGE } from '../utils/imageDefaults';

interface PaymentSettings {
  qrisUrl: string;
  bankName: string;
  bankNumber: string;
  accountName: string;
  whatsapp: string;
}

const BookingPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const state = location.state as { 
    flight: Flight; 
    originCode: string; 
    destinationCode: string; 
    searchParams: SearchParams 
  } | null;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    participants: 1
  });

  // Validation Logic: Ensure fields are not just empty spaces
  const isFormValid = formData.name.trim().length > 0 && 
                      formData.email.trim().length > 0 && 
                      formData.phone.trim().length > 0;

  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    qrisUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SkyTravel_Payment_123',
    bankName: 'BCA',
    bankNumber: '1258-2525-2584',
    accountName: 'SPESSOLVE OPEN TRIP',
    whatsapp: '628123456789'
  });

  const [bookingId, setBookingId] = useState<string>('');
  const [isOrderCreated, setIsOrderCreated] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'UNPAID' | 'PENDING' | 'APPROVED'>('UNPAID');
  const [paymentMethod, setPaymentMethod] = useState<'QRIS' | 'TRANSFER'>('QRIS');
  
  // New State for included destinations count
  const [includedCount, setIncludedCount] = useState(3);

  useEffect(() => {
    if (!state?.flight) {
      navigate('/');
      return;
    }

    const storedPayment = localStorage.getItem('skyTravel_paymentSettings');
    if (storedPayment) {
        try {
            setPaymentSettings(JSON.parse(storedPayment));
        } catch(e) {}
    }

    if (state.searchParams?.passengers) {
        setFormData(prev => ({ ...prev, participants: state.searchParams.passengers }));
    }

    // Determine count from passed flight data OR generic logic
    if (state.flight.includedPlaces && state.flight.includedPlaces.length > 0) {
        setIncludedCount(state.flight.includedPlaces.length);
    } else {
        // Fallback calculation logic
        const cityQuery = state.searchParams?.to || state.destinationCode || '';
        let count = 3; 
        
        try {
            const stored = localStorage.getItem('skyTravel_destination_details');
            if (stored) {
                const details = JSON.parse(stored);
                const found = details.find((d: any) => 
                    cityQuery.toLowerCase().includes(d.city.toLowerCase()) || 
                    d.city.toLowerCase().includes(cityQuery.toLowerCase())
                );
                if (found && found.topAttractions) {
                    count = found.topAttractions.length;
                }
            }
            if (count === 3 && cityQuery.toLowerCase().includes('sumba')) count = 4;
        } catch (e) { 
            console.error("Error determining included destinations", e);
        }
        setIncludedCount(count);
    }

  }, [state, navigate]);

  // Polling for Booking Status Updates (e.g. Approved by Admin)
  useEffect(() => {
    if (!bookingId) return;

    const checkStatus = () => {
        const storedBookings = localStorage.getItem('skyTravel_bookings');
        if (storedBookings) {
            try {
                const bookings = JSON.parse(storedBookings);
                const myBooking = bookings.find((b: any) => b.id === bookingId);
                if (myBooking && myBooking.paymentStatus === 'APPROVED' && paymentStatus !== 'APPROVED') {
                    setPaymentStatus('APPROVED');
                }
            } catch (e) {}
        }
    };

    const interval = setInterval(checkStatus, 2000); // Check every 2s
    return () => clearInterval(interval);
  }, [bookingId, paymentStatus]);

  if (!state?.flight) return null;

  const { flight, destinationCode } = state;
  const grandTotal = flight.price * formData.participants;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleParticipantsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = parseInt(e.target.value) || 1;
      setFormData(prev => ({ ...prev, participants: Math.max(1, val) }));
  };

  const handleCreateOrder = () => {
      if (!isFormValid) return; // Guard clause

      // 1. Create UNPAID Booking
      const newId = `TRIP-${Math.floor(Math.random() * 10000)}`;
      setBookingId(newId);

      const newBooking = {
          id: newId,
          name: formData.name,
          dest: flight.airline, // Store Package Name
          date: state.searchParams?.departDate || flight.date || new Date().toISOString().split('T')[0],
          pax: formData.participants,
          status: 'Unpaid', // Initial UI Status
          phone: formData.phone,
          total: grandTotal,
          paymentStatus: 'UNPAID' // Initial Logic Status
      };

      const storedBookings = localStorage.getItem('skyTravel_bookings');
      let bookings = [];
      if (storedBookings) {
          try {
              bookings = JSON.parse(storedBookings);
          } catch (e) {}
      }
      localStorage.setItem('skyTravel_bookings', JSON.stringify([newBooking, ...bookings]));
      
      setIsOrderCreated(true);
      setPaymentStatus('UNPAID');
      // Scroll to top to show payment details clearly
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUserConfirmation = () => {
      if (paymentStatus === 'PENDING') return;

      // 2. Update to PENDING
      const storedBookings = localStorage.getItem('skyTravel_bookings');
      if (storedBookings) {
          const bookings = JSON.parse(storedBookings);
          const updated = bookings.map((b: any) => {
              if(b.id === bookingId) {
                  return { ...b, status: 'Pending', paymentStatus: 'PENDING' };
              }
              return b;
          });
          localStorage.setItem('skyTravel_bookings', JSON.stringify(updated));
      }

      setPaymentStatus('PENDING');

      const phoneNumber = paymentSettings.whatsapp || "628123456789";
      const methodText = paymentMethod === 'QRIS' ? 'QRIS Scan' : `Transfer Bank ${paymentSettings.bankName}`;
      const message = `Halo Admin, saya sudah melakukan pembayaran via ${methodText} untuk trip:

- Order ID: ${bookingId}
- Trip Package: ${flight.airline}
- Included: ${includedCount} Destinations
- Nama: ${formData.name}
- Jumlah Peserta: ${formData.participants}
- Total: ${formatIDR(grandTotal)}

Status saat ini: Pending
Mohon konfirmasi pembayaran saya.`;

      const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="bg-[#F5F8FA] min-h-screen pt-10 pb-20 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-bold text-gray-500 mb-6 animate-fade-in">
            <a href="#/" className="hover:text-sky-600 transition-colors">Home</a>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900">Booking</span>
        </div>

        {/* Header */}
        <div className="mb-8 flex items-center gap-4 animate-fade-in-up">
            <button 
                onClick={() => navigate('/')} 
                className="group flex items-center gap-2 bg-white px-5 py-2.5 rounded-xl text-sky-600 hover:text-sky-700 font-bold shadow-sm border border-gray-100 hover:border-sky-200 transition-all"
            >
                <span className="group-hover:-translate-x-1 transition-transform">←</span>
                Kembali ke Beranda
            </button>
            <h1 className="text-2xl font-extrabold text-gray-900 ml-4">Selesaikan Pemesanan</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left: Booking Form & Payment */}
            <div className="lg:col-span-2 space-y-6 animate-fade-in-up" style={{animationDelay: '0.1s'}}>
                
                {/* Contact Details */}
                <div className={`bg-white rounded-xl p-6 shadow-sm border ${isOrderCreated ? 'border-sky-200 ring-2 ring-sky-50' : 'border-gray-200'} transition-all`}>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-sm">1</span>
                            Data Pemesan
                        </h2>
                        {isOrderCreated && <span className="bg-sky-100 text-sky-700 text-xs font-bold px-2 py-1 rounded">TERSIMPAN</span>}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Nama Lengkap</label>
                            <input 
                                type="text" 
                                name="name" 
                                value={formData.name} 
                                onChange={handleInputChange}
                                disabled={isOrderCreated}
                                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm font-medium focus:ring-4 focus:ring-sky-100 focus:border-sky-500 outline-none transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                                placeholder="Sesuai KTP" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Email</label>
                            <input 
                                type="email" 
                                name="email" 
                                value={formData.email} 
                                onChange={handleInputChange}
                                disabled={isOrderCreated}
                                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm font-medium focus:ring-4 focus:ring-sky-100 focus:border-sky-500 outline-none transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                                placeholder="email@example.com" 
                            />
                        </div>
                        <div className="md:col-span-2">
                             <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Nomor WhatsApp</label>
                             <input 
                                type="tel" 
                                name="phone" 
                                value={formData.phone} 
                                onChange={handleInputChange}
                                disabled={isOrderCreated}
                                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm font-medium focus:ring-4 focus:ring-sky-100 focus:border-sky-500 outline-none transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                                placeholder="08123456789" 
                            />
                        </div>
                    </div>
                </div>

                {/* Participant Count */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                     <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-sm">2</span>
                        Jumlah Peserta
                    </h2>
                    <div className="flex items-center gap-4">
                         <button 
                            onClick={() => setFormData(prev => ({ ...prev, participants: Math.max(1, prev.participants - 1) }))}
                            disabled={isOrderCreated}
                            className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600 disabled:opacity-50"
                         >
                             -
                         </button>
                         <input 
                            type="number" 
                            value={formData.participants} 
                            onChange={handleParticipantsChange}
                            disabled={isOrderCreated}
                            className="w-20 text-center bg-gray-50 border border-gray-200 rounded-lg py-2.5 font-bold text-gray-900 focus:ring-0 outline-none disabled:bg-gray-100" 
                        />
                        <button 
                            onClick={() => setFormData(prev => ({ ...prev, participants: prev.participants + 1 }))}
                            disabled={isOrderCreated}
                            className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600 disabled:opacity-50"
                         >
                             +
                         </button>
                         <span className="text-sm font-bold text-gray-500">Orang</span>
                    </div>
                </div>

                {/* Step 3: Payment Section */}
                <div className={`bg-white rounded-xl p-6 shadow-sm border ${
                    paymentStatus === 'APPROVED' ? 'border-green-200 bg-green-50' : 
                    isOrderCreated ? 'border-gray-200 opacity-100' : 'border-gray-100 opacity-50 grayscale'
                } transition-all`}>
                     <h2 className={`text-lg font-bold mb-6 flex items-center gap-2 ${paymentStatus === 'APPROVED' ? 'text-green-800' : 'text-gray-900'}`}>
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${paymentStatus === 'APPROVED' ? 'bg-green-200 text-green-700' : 'bg-sky-100 text-sky-600'}`}>3</span>
                        {paymentStatus === 'APPROVED' ? 'Status Pembayaran' : 'Pembayaran'}
                    </h2>
                    
                    {isOrderCreated ? (
                        <>
                            {paymentStatus === 'APPROVED' ? (
                                <div className="text-center py-6 animate-fade-in-up">
                                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-green-100">
                                        <i className="ki-duotone ki-check-circle text-4xl text-green-500">
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10"><path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" /></svg>
                                        </i>
                                    </div>
                                    <h3 className="text-2xl font-black text-green-700 mb-2">Booking Confirmed!</h3>
                                    <p className="text-green-600 font-medium mb-6">Pembayaran Anda telah diverifikasi.<br/>E-Ticket akan dikirimkan ke email {formData.email}.</p>
                                    
                                    <button 
                                        onClick={() => navigate('/success')}
                                        className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-green-600/20 transition-all"
                                    >
                                        Lihat Tiket
                                    </button>
                                </div>
                            ) : (
                                <>
                                    {/* Payment Method Selector */}
                                    <div className="grid grid-cols-2 gap-3 mb-6">
                                        <button 
                                            onClick={() => setPaymentMethod('QRIS')}
                                            className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all group ${
                                                paymentMethod === 'QRIS' 
                                                ? 'bg-sky-50 border-sky-500 text-sky-700 ring-1 ring-sky-500 shadow-sm' 
                                                : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                                            }`}
                                        >
                                            <i className={`ki-duotone ki-scan-barcode text-3xl ${paymentMethod === 'QRIS' ? 'text-sky-600' : 'text-gray-400 group-hover:text-gray-600'}`}>
                                                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path opacity="0.3" d="M3 6C3 4.34315 4.34315 3 6 3H9C9.55228 3 10 3.44772 10 4C10 4.55228 9.55228 5 9 5H6C5.44772 5 5 5.44772 5 6V9C5 9.55228 4.55228 10 4 10C3.44772 10 3 9.55228 3 9V6Z" fill="currentColor"/><path d="M3 15C3 14.4477 3.44772 14 4 14C4.55228 14 5 14.4477 5 15V18C5 18.5523 5.44772 19 6 19H9C9.55228 19 10 19.4477 10 20C10 20.5523 9.55228 21 9 21H6C4.34315 21 3 19.6569 3 18V15Z" fill="currentColor"/><path opacity="0.3" d="M21 15V18C21 19.6569 19.6569 21 18 21H15C14.4477 21 14 20.5523 14 20C14 19.4477 14.4477 19 15 19H18C18.5523 19 19 18.5523 19 18V15C19 14.4477 19.4477 14 20 14C20.5523 14 21 14.4477 21 15Z" fill="currentColor"/><path d="M21 9V6C21 4.34315 19.6569 3 18 3H15C14.4477 3 14 3.44772 14 4C14 4.55228 14.4477 5 15 5H18C18.5523 5 19 5.44772 19 6V9C19 9.55228 19.4477 10 20 10C20.5523 10 21 9.55228 21 9Z" fill="currentColor"/><path opacity="0.3" d="M7 7C7 6.44772 7.44772 6 8 6H16C16.5523 6 17 6.44772 17 7V17C17 17.5523 16.5523 18 16 18H8C7.44772 18 7 17.5523 7 17V7Z" fill="currentColor"/></svg>
                                            </i>
                                            <span className="text-sm font-bold">QRIS</span>
                                        </button>
                                        <button 
                                            onClick={() => setPaymentMethod('TRANSFER')}
                                            className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all group ${
                                                paymentMethod === 'TRANSFER' 
                                                ? 'bg-sky-50 border-sky-500 text-sky-700 ring-1 ring-sky-500 shadow-sm' 
                                                : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                                            }`}
                                        >
                                            <i className={`ki-duotone ki-bank text-3xl ${paymentMethod === 'TRANSFER' ? 'text-sky-600' : 'text-gray-400 group-hover:text-gray-600'}`}>
                                                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path opacity="0.3" d="M4 11H20C20.6 11 21 11.4 21 12C21 12.6 20.6 13 20 13H4C3.4 13 3 12.6 3 12C3 11.4 3.4 11 4 11Z" fill="currentColor"/><path d="M3.5 8C2.7 8 2 7.3 2 6.5C2 5.7 2.7 5 3.5 5C4.3 5 5 5.7 5 6.5C5 7.3 4.3 8 3.5 8Z" fill="currentColor"/><path d="M20.5 8C19.7 8 19 7.3 19 6.5C19 5.7 19.7 5 20.5 5C21.3 5 22 5.7 22 6.5C22 7.3 21.3 8 20.5 8Z" fill="currentColor"/><path d="M12 2C16.2 2 20.2 4.1 22.8 7.3C23.2 7.7 22.9 8.3 22.4 8.3H1.60001C1.10001 8.3 0.800011 7.7 1.20001 7.3C3.80001 4.1 7.8 2 12 2Z" fill="currentColor"/><path d="M18.8 15H17.2C16.6 15 16.2 15.4 16.2 16C16.2 16.6 16.6 17 17.2 17H18.8C19.4 17 19.8 16.6 19.8 16C19.8 15.4 19.4 15 18.8 15Z" fill="currentColor"/><path d="M13.8 15H12.2C11.6 15 11.2 15.4 11.2 16C11.2 16.6 11.6 17 12.2 17H13.8C14.4 17 14.8 16.6 14.8 16C14.8 15.4 14.4 15 13.8 15Z" fill="currentColor"/><path d="M8.8 15H7.2C6.6 15 6.2 15.4 6.2 16C6.2 16.6 6.6 17 7.2 17H8.8C9.4 17 9.8 16.6 9.8 16C9.8 15.4 9.4 15 8.8 15Z" fill="currentColor"/><path opacity="0.3" d="M20 22H4C3.4 22 3 21.6 3 21V19C3 18.4 3.4 18 4 18H20C20.6 18 21 18.4 21 19V21C21 21.6 20.6 22 20 22Z" fill="currentColor"/></svg>
                                            </i>
                                            <span className="text-sm font-bold">Bank Transfer</span>
                                        </button>
                                    </div>

                                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 text-center mb-6 min-h-[300px] flex flex-col justify-center">
                                        
                                        {paymentMethod === 'QRIS' ? (
                                            <>
                                                <p className="text-sm font-bold text-gray-500 mb-4">Scan QRIS untuk membayar</p>
                                                <div className="bg-white p-4 rounded-lg shadow-sm inline-block mb-4 mx-auto">
                                                    <img 
                                                        src={paymentSettings.qrisUrl} 
                                                        alt="QRIS Code" 
                                                        className="w-48 h-48 object-contain" 
                                                        onError={(e) => {
                                                            const target = e.target as HTMLImageElement;
                                                            target.onerror = null;
                                                            target.src = FALLBACK_IMAGE;
                                                        }}
                                                    />
                                                </div>
                                            </>
                                        ) : (
                                            <div className="w-full">
                                                <p className="text-sm font-bold text-gray-500 mb-4">Transfer Manual ke</p>
                                                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm w-full text-left relative overflow-hidden group">
                                                    <div className="absolute top-0 right-0 w-24 h-24 bg-sky-50 rounded-bl-full -mr-8 -mt-8 z-0"></div>
                                                    
                                                    <div className="relative z-10 flex items-center gap-4 mb-4 border-b border-gray-100 pb-4">
                                                        <div className="w-12 h-12 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold text-xs shadow-md">
                                                            {paymentSettings.bankName}
                                                        </div>
                                                        <div>
                                                            <span className="block text-xs text-gray-400 font-bold uppercase tracking-wider">Bank Tujuan</span>
                                                            <span className="block font-bold text-gray-800 text-lg">{paymentSettings.bankName}</span>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="relative z-10 mb-2">
                                                        <span className="text-xs text-gray-400 block font-bold uppercase tracking-wider mb-1">Nomor Rekening</span>
                                                        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
                                                            <span className="text-xl font-mono font-bold text-gray-900 tracking-wide">{paymentSettings.bankNumber}</span>
                                                            <button className="text-sky-600 hover:text-sky-700 p-1">
                                                                <i className="ki-duotone ki-copy text-xl"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M7.5 3.375c0-1.036.84-1.875 1.875-1.875h.375a3.75 3.75 0 013.75 3.75v1.875C13.5 8.161 14.34 9 15.375 9h1.875A3.75 3.75 0 0121 12.75v3.375C21 17.16 20.16 18 19.125 18h-9.75A1.875 1.875 0 017.5 16.125V3.375z" /><path d="M15 5.25a5.23 5.23 0 00-1.279-3.434 9.768 9.768 0 016.963 6.963A5.23 5.23 0 0017.25 7.5h-1.875A.375.375 0 0115 7.125V5.25zM4.875 6H6v10.125A3.375 3.375 0 009.375 19.5H16.5v1.125c0 1.035-.84 1.875-1.875 1.875h-9.75A1.875 1.875 0 013 20.625V7.875C3 6.839 3.84 6 4.875 6z" /></svg></i>
                                                            </button>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="relative z-10 text-sm font-bold text-gray-600">
                                                        a.n. {paymentSettings.accountName}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <div className="text-left max-w-xs mx-auto space-y-2 text-sm border-t border-gray-200 pt-4 mt-4 w-full">
                                            <div className="flex justify-between pt-2">
                                                <span className="text-gray-900 font-bold">Total Bayar</span>
                                                <span className="font-black text-sky-600 text-lg">{formatIDR(grandTotal)}</span>
                                            </div>
                                            <div className="text-center text-xs text-gray-400 font-mono mt-2">Order ID: {bookingId}</div>
                                        </div>
                                    </div>

                                    <button 
                                        onClick={handleUserConfirmation}
                                        disabled={paymentStatus === 'PENDING'}
                                        className={`w-full font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 ${
                                            paymentStatus === 'PENDING' 
                                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed shadow-none'
                                            : 'bg-green-600 hover:bg-green-700 text-white hover:shadow-green-500/30'
                                        }`}
                                    >
                                        {paymentStatus === 'PENDING' ? (
                                            <>
                                                <i className="ki-duotone ki-check text-xl"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clipRule="evenodd" /></svg></i>
                                                Menunggu Verifikasi
                                            </>
                                        ) : (
                                            <>
                                                Saya Sudah Melakukan Pembayaran
                                                <i className="ki-duotone ki-whatsapp text-xl"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.5 2 2 6.5 2 12C2 13.9 2.5 15.7 3.5 17.2L2 22L6.8 20.5C8.3 21.5 10.1 22 12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2Z" fill="currentColor" opacity="0.3"/></svg></i>
                                            </>
                                        )}
                                    </button>
                                    
                                    {paymentStatus === 'PENDING' && (
                                        <div className="mt-4 text-center">
                                             <p className="text-sm font-bold text-gray-800">Anda sudah mengirim konfirmasi pembayaran</p>
                                             <p className="text-xs text-gray-400 mt-1 animate-pulse">
                                                Admin sedang memverifikasi pembayaran Anda. Mohon tunggu sebentar.
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                        </>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-gray-500 mb-4">Lengkapi data di atas untuk melanjutkan ke pembayaran.</p>
                            <button 
                                onClick={handleCreateOrder}
                                disabled={!isFormValid}
                                className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Lanjut Pembayaran
                            </button>
                        </div>
                    )}
                </div>

            </div>

            {/* Right: Trip Summary */}
            <div className="lg:col-span-1">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 sticky top-24">
                    <div className="h-40 bg-gray-100 rounded-t-xl overflow-hidden relative">
                         <img 
                            src={flight.imageUrl} 
                            alt={flight.airline} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.onerror = null;
                                target.src = FALLBACK_IMAGE;
                            }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                        <div className="absolute bottom-4 left-4 text-white">
                            <span className="text-xs font-bold bg-sky-500 px-2 py-0.5 rounded mb-1 inline-block">Open Trip</span>
                            <h3 className="font-bold text-lg leading-tight">{flight.airline}</h3>
                        </div>
                    </div>
                    <div className="p-6">
                        <div className="space-y-4 text-sm">
                            
                            {/* NEW: Trip Package Details Section */}
                            <div className="border-b border-gray-50 pb-3 mb-3">
                                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Trip Package</p>
                                <p className="text-gray-900 font-bold text-base leading-tight mb-2">{flight.airline}</p>
                                
                                <div className="flex items-start gap-2 bg-sky-50 px-3 py-3 rounded-lg">
                                    <i className="ki-duotone ki-map text-sky-600 text-lg mt-0.5">
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M8.161 2.58a.75.75 0 01.659-.447h6.356a.75.75 0 01.659.447l3 6.625a.75.75 0 01-.06.776l-3.328 4.67a.75.75 0 01-1.222 0l-1.39-1.95a.75.75 0 00-1.223 0l-1.39 1.95a.75.75 0 01-1.223 0l-3.328-4.67a.75.75 0 01-.06-.776l3-6.625zM12 11.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" clipRule="evenodd" /><path d="M12.75 15.69l-1.096 1.54a.75.75 0 01-1.308 0l-1.096-1.54a.75.75 0 01-.06-.776l.295-.652a4.502 4.502 0 002.32 0l.295.652a.75.75 0 01-.06.776z" /></svg>
                                    </i>
                                    <div>
                                        <span className="text-xs font-bold text-sky-700 uppercase tracking-wide block mb-1">Included Destinations</span>
                                        {flight.includedPlaces && flight.includedPlaces.length > 0 ? (
                                            <ul className="text-xs text-gray-700 space-y-1 list-disc list-inside">
                                                {flight.includedPlaces.slice(0, 4).map((place, i) => (
                                                    <li key={i}>{place}</li>
                                                ))}
                                                {flight.includedPlaces.length > 4 && <li>+{flight.includedPlaces.length - 4} more</li>}
                                            </ul>
                                        ) : (
                                            <span className="text-sm font-bold text-sky-700">{includedCount} Destinations</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-between border-b border-gray-50 pb-3">
                                <span className="text-gray-500">Package Price</span>
                                <span className="text-gray-900 font-bold">{formatIDR(flight.price)} <span className="text-xs text-gray-400 font-normal">/ pax</span></span>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                <span className="text-gray-500 font-bold">Total ({formData.participants} Pax)</span>
                                <span className="text-2xl font-black text-sky-600">{formatIDR(grandTotal)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default BookingPage;