import React, { useState, useEffect } from 'react';
import { Flight } from '../types';
import { formatIDR } from '../utils/formatters';
import { FALLBACK_IMAGE } from '../utils/imageDefaults';

interface JoinTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  flight: Flight | null;
  destination?: string;
  date?: string;
}

interface PaymentSettings {
  qrisUrl: string;
  bankName: string;
  bankNumber: string;
  accountName: string;
  whatsapp: string;
}

const JoinTripModal: React.FC<JoinTripModalProps> = ({ isOpen, onClose, flight, destination, date }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    participants: 1
  });

  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    qrisUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SkyTravel_Payment_123',
    bankName: 'BCA',
    bankNumber: '1258-2525-2584',
    accountName: 'SPESSOLVE OPEN TRIP',
    whatsapp: '628123456789'
  });

  const [step, setStep] = useState(1); // 1: Details, 2: Payment
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingId, setBookingId] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setFormData({ name: '', phone: '', participants: 1 });
      setBookingId('');
      const storedPayment = localStorage.getItem('skyTravel_paymentSettings');
      if (storedPayment) {
        try {
            setPaymentSettings(JSON.parse(storedPayment));
        } catch(e) {}
      }
    }
  }, [isOpen]);

  if (!isOpen || !flight) return null;

  const total = flight.price * formData.participants;
  const tripTitle = flight.airline || destination || 'Open Trip';

  const handleCreateOrder = () => {
    if (formData.name && formData.phone) {
        // Generate ID
        const newId = `TRIP-${Math.floor(Math.random() * 10000)}`;
        setBookingId(newId);

        // 1. Save as UNPAID initially
        const newBooking = {
            id: newId,
            name: formData.name,
            dest: tripTitle,
            date: date || flight.date || new Date().toISOString().split('T')[0],
            pax: formData.participants,
            status: 'Unpaid', // UI Display status
            phone: formData.phone,
            total: total,
            paymentStatus: 'UNPAID' // Logic status
        };

        const storedBookings = localStorage.getItem('skyTravel_bookings');
        let bookings = [];
        if (storedBookings) {
            try {
                bookings = JSON.parse(storedBookings);
            } catch (e) {}
        }
        localStorage.setItem('skyTravel_bookings', JSON.stringify([newBooking, ...bookings]));

        // Move to payment step
        setStep(2);
    }
  };

  const handleUserConfirmation = () => {
      setIsProcessing(true);
      
      // 2. Update to PENDING
      const storedBookings = localStorage.getItem('skyTravel_bookings');
      if (storedBookings) {
          const bookings = JSON.parse(storedBookings);
          const updatedBookings = bookings.map((b: any) => {
              if (b.id === bookingId) {
                  return { ...b, status: 'Pending', paymentStatus: 'PENDING' };
              }
              return b;
          });
          localStorage.setItem('skyTravel_bookings', JSON.stringify(updatedBookings));
      }

      // WhatsApp Redirect
      const phoneNumber = paymentSettings.whatsapp || "628123456789";
      const message = `Halo Admin, saya sudah melakukan pembayaran untuk trip:

- Order ID: ${bookingId}
- Destinasi: ${tripTitle}
- Nama: ${formData.name}
- Total: ${formatIDR(total)}

Status saat ini: Pending
Mohon konfirmasi pembayaran saya.`;

      setTimeout(() => {
          setIsProcessing(false);
          const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
          window.open(whatsappUrl, '_blank');
          onClose();
      }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-fade-in">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-up">
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0">
                <div>
                    <h3 className="font-bold text-lg text-gray-900">{step === 1 ? 'Gabung Open Trip' : 'Konfirmasi & Bayar'}</h3>
                    <p className="text-xs text-gray-500">{tripTitle}</p>
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-900 transition-colors bg-gray-100 rounded-full p-1.5">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6L18 18" />
                    </svg>
                </button>
            </div>

            <div className="p-6">
                {step === 1 ? (
                    <div className="space-y-4">
                        {/* Image Preview */}
                        <div className="h-32 bg-gray-100 rounded-lg overflow-hidden relative mb-4">
                            <img 
                                src={flight.imageUrl} 
                                alt={tripTitle} 
                                className="w-full h-full object-cover" 
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.onerror = null;
                                    target.src = FALLBACK_IMAGE;
                                }}
                            />
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                <span className="text-white font-bold text-xl drop-shadow-md">{formatIDR(flight.price)}<span className="text-sm font-normal">/pax</span></span>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Nama Lengkap</label>
                            <input 
                                type="text" 
                                value={formData.name} 
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg p-3 outline-none focus:ring-4 focus:ring-sky-100 focus:border-sky-500 transition-all" 
                                placeholder="Masukkan nama anda"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">WhatsApp</label>
                            <input 
                                type="tel" 
                                value={formData.phone} 
                                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg p-3 outline-none focus:ring-4 focus:ring-sky-100 focus:border-sky-500 transition-all" 
                                placeholder="08123456789"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Jumlah Peserta</label>
                            <div className="flex items-center gap-4">
                                <button 
                                    onClick={() => setFormData({...formData, participants: Math.max(1, formData.participants - 1)})}
                                    className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 font-bold"
                                >-</button>
                                <span className="font-bold text-lg w-8 text-center">{formData.participants}</span>
                                <button 
                                    onClick={() => setFormData({...formData, participants: formData.participants + 1})}
                                    className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 font-bold"
                                >+</button>
                            </div>
                        </div>

                        <div className="pt-4 mt-2">
                             <button 
                                onClick={handleCreateOrder}
                                disabled={!formData.name || !formData.phone}
                                className="w-full bg-sky-600 hover:bg-sky-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-3.5 rounded-xl shadow-md transition-all flex justify-center items-center gap-2"
                            >
                                Lanjut ke Pembayaran
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" /></svg>
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                         <div className="text-center">
                            <p className="text-gray-500 text-sm mb-2">Total Tagihan</p>
                            <h2 className="text-3xl font-black text-sky-600">{formatIDR(total)}</h2>
                            <span className="inline-block mt-2 px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold">Ref: {bookingId}</span>
                         </div>

                         <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                             <h4 className="font-bold text-gray-800 mb-3 text-sm">Metode Pembayaran</h4>
                             <div className="flex items-center gap-4 bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
                                 <div className="w-12 h-12 bg-blue-50 flex items-center justify-center rounded text-blue-700 font-bold text-xs border border-blue-100">
                                     {paymentSettings.bankName}
                                 </div>
                                 <div className="flex-1">
                                     <p className="text-xs text-gray-500">Bank Transfer / QRIS</p>
                                     <p className="font-bold text-gray-900 text-sm">{paymentSettings.bankNumber}</p>
                                     <p className="text-[10px] text-gray-400">{paymentSettings.accountName}</p>
                                 </div>
                             </div>
                         </div>

                         <div className="text-center">
                            <p className="text-xs text-gray-500 mb-4">
                                Klik tombol di bawah untuk konfirmasi ke WhatsApp Admin. Status booking Anda akan berubah menjadi Pending.
                            </p>
                            <button 
                                onClick={handleUserConfirmation}
                                disabled={isProcessing}
                                className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-green-500/30 transition-all flex justify-center items-center gap-2"
                            >
                                {isProcessing ? 'Memproses...' : (
                                    <>
                                        Saya Sudah Melakukan Pembayaran
                                        <i className="ki-duotone ki-whatsapp text-lg"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.5 2 2 6.5 2 12C2 13.9 2.5 15.7 3.5 17.2L2 22L6.8 20.5C8.3 21.5 10.1 22 12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2Z" fill="currentColor" opacity="0.3"/></svg></i>
                                    </>
                                )}
                            </button>
                             <button 
                                onClick={() => setStep(1)}
                                className="mt-4 text-sm font-bold text-gray-400 hover:text-gray-600"
                            >
                                Kembali
                            </button>
                         </div>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};

export default JoinTripModal;