import React, { useState } from 'react';
import axios from 'axios';
import { LogIn, Mail, Lock, Loader2 } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await axios.post('http://127.0.0.1:8000/api/login', { email, password });
            
            // Data save karein
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));

            // Axios header update karein for immediate future calls
            axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;

            // Full page reload taake App.tsx ka state update ho jaye
            window.location.reload(); 
        } catch (err: any) {
            setError(err.response?.data?.message || "Invalid credentials. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4 font-sans text-[#2C3E50] antialiased">
            <form onSubmit={handleLogin} className="max-w-md w-full bg-white rounded-lg shadow-[0_2px_8px_rgba(0,0,0,0.05)] p-8 border border-[#E0E0E0] transition-all duration-300 hover:border-[#D4A574]/40 hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)]">
                <div className="text-center mb-8">
                    <div className="size-16 bg-[#1A1F2E] text-[#D4A574] rounded-lg flex items-center justify-center mx-auto mb-4 shadow-md">
                        <LogIn size={30} />
                    </div>
                    <h1 className="text-2xl font-bold text-[#1A1F2E] tracking-tight">VELO DINE</h1>
                    <p className="text-xs text-[#7F8C8D] mt-2">Sign in to your account</p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-[#E74C3C]/10 text-[#E74C3C] text-xs rounded border border-[#E74C3C]/20 font-medium">
                        {error}
                    </div>
                )}

                <div className="space-y-5">
                    <div>
                        <label className="block text-xs font-semibold text-[#1A1F2E] mb-1.5">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7F8C8D]" size={18} />
                            <input 
                                type="email" 
                                placeholder="Enter your email address" 
                                className="w-full bg-white border border-[#E0E0E0] focus:border-[#D4A574] focus:ring-1 focus:ring-[#D4A574] rounded pl-11 py-3 text-sm text-[#2C3E50] placeholder-[#7F8C8D] transition-all outline-none" 
                                onChange={e => setEmail(e.target.value)} 
                                required 
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-[#1A1F2E] mb-1.5">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7F8C8D]" size={18} />
                            <input 
                                type="password" 
                                placeholder="Enter your password" 
                                className="w-full bg-white border border-[#E0E0E0] focus:border-[#D4A574] focus:ring-1 focus:ring-[#D4A574] rounded pl-11 py-3 text-sm text-[#2C3E50] placeholder-[#7F8C8D] transition-all outline-none" 
                                onChange={e => setPassword(e.target.value)} 
                                required 
                            />
                        </div>
                    </div>

                    <button 
                        disabled={loading} 
                        className="w-full bg-[#1A1F2E] text-white font-semibold py-3 px-6 rounded-[6px] hover:bg-[#0F1419] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-md disabled:bg-slate-200 disabled:text-slate-400"
                    >
                        {loading ? <Loader2 className="animate-spin" size={18} /> : 'Sign In'}
                    </button>
                </div>
            </form>
        </div>
    );
}