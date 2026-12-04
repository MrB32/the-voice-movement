'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { EnvelopeIcon, LockClosedIcon, EyeIcon, EyeSlashIcon, ArrowLeftOnRectangleIcon } from '@heroicons/react/24/solid';
import Image from 'next/image';

export default function AdminLoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg('');

        const { error } = await supabase.auth.signInWithPassword({ email, password});

        if (error) {
            setErrorMsg(error.message);
            setLoading(false);
        } else {
            router.push('/admin');
        }
        setLoading(false);
    };

    return (
        <div className="max-w-md mx-auto bg-gray-100 p-8 rounded-xl drop-shadow-2xl shadow-md border border-gray-100 mt-12">
            <Image src="/logo.jpg" alt="THE VOICE MOVEMENT" width={70} height={10}
            className="rounded-md w-13 sm:w-16 animate-bounce object-cover flex justify-center mx-auto drop-shadow-2xl shadow-sm" style={{animationDuration: '3s'}}>
            </Image>
            <h2 className="sm:text-2xl text-xl font-bold text-center text-gray-600 mb-6">
                Admin Login
            </h2>

            <span className="animate-pulse drop-shadow-2xl shadow-sky-200 justify-center items-center text-center">
                {errorMsg && (
                    <div className="bg-red-200 text-red-700 p-3 rounded-md text-sm mb-4">
                        {errorMsg}
                    </div>
                )}
            </span>

            <form onSubmit={handleLogin} className="space-y-4">
                <div>
                    <label className="flex space-y-1">
                        <EnvelopeIcon className="w-5 h-5 mb-1.5 text-slate-400"></EnvelopeIcon>
                        <span className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Email</span>
                    </label>
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} 
                    className="w-full p-2.5 pr-12 drop-shadow-xl focus:bg-white shadow-inner hover:bg-white  border-gray-800 rounded-md text-gray-900 bg-gray-200 ring-2 ring-gray-50 outline-none" placeholder="Enter the Admin Email"></input>
                </div>

                <div className="relative">
                    <label className="flex space-y-1.5">
                        <LockClosedIcon className="w-5 h-5 text-slate-400"></LockClosedIcon>
                        <span className="block text-sm font-semibold ml-1 text-gray-700 mb-1">Password</span>
                    </label>
                    <input type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter the Admin Password"
                    className="w-full p-2.5 pr-12 drop-shadow-xl focus:bg-white shadow-inner hover:bg-white  border-gray-800 rounded-md text-gray-900 bg-gray-200 ring-2 ring-gray-50 outline-none">
                    </input>

                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-600 hover:text-red-600 focus:outline-none">
                        {showPassword ? <EyeSlashIcon className="w-5 h-5"></EyeSlashIcon> : <EyeIcon className="w-5 h-5"></EyeIcon>}
                    </button>

                    <a href="/forgot-password" className="text-xs text-blue-900 hover:underline">
                        Forgot Password?
                    </a>
                </div>

                <button type="submit" disabled={loading} className="w-full bg-gray-700 hover:bg-gray-400 hover:text-black text-white relative justify-center flex items-center font-bold py-2.5 rounded-md transition disabled:opacity-50 drop-shadow-2xl shadow-sm">
                        {loading ? 
                        <span className="flex place-items-center">
                            Signing In
                        <svg className="animate-spin h-7 w-8 ml-1.5 text-gray-50"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24">

                            <circle className="opacity-25 justify-center"
                            cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                                
                            </path>
                        </svg> 
                        </span> : <span className="flex"><ArrowLeftOnRectangleIcon className="w-5 h-5 mr-1"></ArrowLeftOnRectangleIcon>Sign In</span>}
                    </button>
            </form>

        </div>

    );
}