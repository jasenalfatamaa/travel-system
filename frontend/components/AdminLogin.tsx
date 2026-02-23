import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API delay for admin auth
    setTimeout(() => {
        setIsLoading(false);
        // Redirect to Admin Dashboard upon success
        console.log("Admin logged in:", email);
        navigate('/admin-dashboard');
    }, 1500);
  };

  const fillCredentials = () => {
    setEmail('admin@skytravel.id');
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F5F8FA] font-sans relative">
        
        {/* Back to Home Button */}
        <button 
            onClick={() => navigate('/')}
            className="absolute top-6 left-6 md:top-8 md:left-8 flex items-center gap-2 bg-white px-5 py-2.5 rounded-xl text-sky-600 hover:text-sky-700 font-bold text-sm shadow-sm border border-gray-100 hover:border-sky-200 transition-all animate-fade-in group"
        >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            Kembali ke Beranda
        </button>
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-bold text-gray-500 mb-6 animate-fade-in">
            <a href="#/" className="hover:text-sky-600 transition-colors">Home</a>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900">Admin Login</span>
        </div>

        {/* Logo Section */}
        <div className="mb-10 text-center animate-fade-in-up">
            <div className="flex items-center justify-center gap-3 mb-4">
                <div className="w-12 h-12 bg-sky-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-sky-200">
                    <i className="ki-duotone ki-compass text-2xl">
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z" fill="currentColor" fillOpacity="0.3"/>
                        <path d="M14.5 9.5L9.5 14.5M14.5 9.5L12 16L9.5 14.5M14.5 9.5L16 12L9.5 14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </i>
                </div>
            </div>
            <h1 className="text-gray-900 font-extrabold text-2xl">SkyTravel Admin</h1>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-10 w-full max-w-[450px] animate-fade-in-up" style={{animationDelay: '0.1s'}}>
            <div className="text-center mb-10">
                <h2 className="text-gray-900 font-bold text-xl mb-2">Sign In to Dashboard</h2>
                <div className="text-gray-400 text-sm font-medium">
                    Enter your details to access trip management
                </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
                
                {/* Email Input */}
                <div className="flex flex-col gap-2">
                    <label className="text-gray-700 text-xs font-bold uppercase tracking-wider">Email</label>
                    <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-800 font-medium focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100 focus:bg-white transition-all"
                        placeholder="admin@skytravel.id"
                        autoComplete="off"
                        required
                    />
                </div>

                {/* Password Input */}
                <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                        <label className="text-gray-700 text-xs font-bold uppercase tracking-wider">Password</label>
                        <a href="#" className="text-sky-600 text-xs font-bold hover:text-sky-700">Forgot Password ?</a>
                    </div>
                    <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-800 font-medium focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100 focus:bg-white transition-all"
                        placeholder="••••••••"
                        required
                    />
                </div>

                {/* Action Button */}
                <button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3.5 px-6 rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
                >
                    {isLoading ? (
                        <span className="flex items-center gap-2">
                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            Signing In...
                        </span>
                    ) : (
                        "Sign In"
                    )}
                </button>

                {/* Quick Login (Demo) */}
                <div className="border-t border-dashed border-gray-200 pt-6 mt-4">
                    <p className="text-center text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Quick Login (Demo Only)</p>
                    <div className="flex justify-center">
                        <button 
                            type="button"
                            onClick={fillCredentials}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 hover:border-sky-200 hover:text-sky-600 rounded-lg text-xs font-bold text-gray-600 transition-all group"
                        >
                            <i className="ki-duotone ki-shield-tick text-sky-600 text-sm group-hover:scale-110 transition-transform">
                                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5"><path opacity="0.3" d="M10.4 3.60001L12 6L13.6 3.60001C14.1 3.00001 15.2 2.40001 16.4 2.40001C18.6 2.40001 20.4 4.20001 20.4 6.40001V8.80001C20.4 9.40001 19.9 9.80001 19.4 9.80001H4.60001C4.10001 9.80001 3.60001 9.40001 3.60001 8.80001V6.40001C3.60001 4.20001 5.40001 2.40001 7.60001 2.40001C8.80001 2.40001 9.90001 2.90001 10.4 3.60001Z" fill="currentColor"/><path d="M12 21.6C7.40002 21.6 3.60001 17.8 3.60001 13.2V11.2C3.60001 10.7 4.10002 10.2 4.60002 10.2H19.4C19.9 10.2 20.4 10.7 20.4 11.2V13.2C20.4 17.8 16.6 21.6 12 21.6ZM12 17.4C13.7 17.4 15 16.1 15 14.4C15 12.7 13.7 11.4 12 11.4C10.3 11.4 9.00002 12.7 9.00002 14.4C9.00002 16.1 10.3 17.4 12 17.4Z" fill="currentColor"/></svg>
                            </i>
                            Auto-fill Admin Credentials
                        </button>
                    </div>
                </div>
            </form>
        </div>

        <div className="mt-10 text-gray-400 text-xs font-medium">
            &copy; 2024 SkyTravel Inc. Management Portal.
        </div>
    </div>
  );
};

export default AdminLogin;