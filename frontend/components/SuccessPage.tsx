import React from 'react';
import { useNavigate } from 'react-router-dom';

const SuccessPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-8 animate-fade-in-up">
      <div className="w-full max-w-md mb-6">
         <div className="flex items-center gap-2 text-xs font-bold text-gray-500 justify-center">
            <a href="#/" className="hover:text-sky-600 transition-colors">Home</a>
            <span className="text-gray-300">/</span>
            <span className="text-gray-500">Booking</span>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900">Success</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-10 max-w-md w-full text-center">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
           <i className="ki-duotone ki-check text-4xl text-emerald-600">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-10 h-10"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
           </i>
        </div>
        
        <h1 className="text-2xl font-extrabold text-gray-900 mb-2">Trip Terkonfirmasi!</h1>
        <p className="text-gray-500 mb-8 font-medium">Open trip Anda berhasil dipesan. Email konfirmasi telah dikirimkan ke inbox Anda.</p>
        
        <div className="bg-gray-50 rounded-xl p-5 mb-8 border border-gray-200 border-dashed">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Kode Booking</p>
            <p className="text-2xl font-mono font-black text-gray-800 tracking-wider">TRIP-{Math.random().toString(36).substring(2, 8).toUpperCase()}</p>
        </div>

        <button 
            onClick={() => navigate('/')}
            className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3.5 px-6 rounded-lg transition-all shadow-md hover:shadow-lg"
        >
            Kembali ke Beranda
        </button>
      </div>
    </div>
  );
};

export default SuccessPage;