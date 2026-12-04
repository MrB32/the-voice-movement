'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { EnvelopeIcon, EyeSlashIcon, EyeIcon, LockClosedIcon, ArrowLeftEndOnRectangleIcon, UserPlusIcon } from '@heroicons/react/24/solid';
import Image from 'next/image';
import RotatingBackground from '../componets/RotatingBackground';

export default function StudentAuth() {
  const [isSignUp, setisSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setMessage('');

    if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) {
            setErrorMsg(error.message);
        } else {
            setMessage('Confirmation Email Sent. Please Check Your Inbox.');
            setisSignUp(false);
        }
    } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
            setErrorMsg(error.message);
        } else {
            router.push('/');
        }
    }
    setLoading(false);
};

return (
    <RotatingBackground>
        <div className="max-w-md mx-auto bg-gray-100/70 sm:p-8 p-6 rounded-xl drop-shadow-2xl shadow-md border border-gray-100">

            <Image src="/logo.jpg" alt="THE VOICE MOVEMENT" width={70} height={100}
            className="rounded-md object-cover flex sm:w-18 w-13 justify-center mx-auto border-2 border-gray-100 shadow-sm animate-bounce" style={{animationDuration: '3s'}}>
            </Image>
            <h2 className="sm:text-2xl text-xl font-bold text-center text-gray-600 mb-6">
                Student Login
            </h2>

            <span className="animate-pulse drop-shadow-2xl shadow-red-200 w-full justify-center items-center text-center">
                {errorMsg && <div className="bg-red-200 text-red-700 p-3 rounded-md text-sm mb-4">{errorMsg}</div>}
                {message && <div className="bg-green-200 text-green-500 p-3 rounded-md text-sm mb-4">{message}</div>}
            </span>

            <form onSubmit={handleAuth} className="space-y-4">
                <div>
                    <label className="flex space-y-1.5">
                        <EnvelopeIcon className="sm:w-5 sm:h-5 h-4 w-4 text-slate-400"></EnvelopeIcon>
                        <span className="block sm:text-sm text-xs font-semibold ml-1 text-gray-700 mb-1">Email</span>
                    </label>
                    <input type="email" placeholder="e.g. example@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} required 
                    className="w-full sm:text-[16px] text-sm p-2.5 pr-12 focus:bg-white shadow-[inset_0_3px_8px_rgba(15,23,42,0.16),inset_0_-2px_5px_rgba(255,255,255,0.8)] hover:bg-white  border-gray-50 rounded-md text-gray-900 bg-gray-200 ring-2 ring-gray-50 outline-none" />
                </div>

                    <div className="relative">
                        <label className="flex mb-1">
                            <LockClosedIcon className="sm:w-5 sm:h-5 h-4 w-4 text-slate-400"></LockClosedIcon>
                            <span className="block sm:text-sm text-xs font-semibold ml-1 text-gray-700 mb-1">Password</span>
                        </label>
                        <input type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder='Enter Password'
                        className="w-full sm:text-[16px] text-sm p-2.5 pr-12 focus:bg-white shadow-[inset_0_3px_8px_rgba(15,23,42,0.16),inset_0_-2px_5px_rgba(255,255,255,0.8)] hover:bg-white  border-gray-50 rounded-md text-gray-900 bg-gray-200 ring-2 ring-gray-50 outline-none">
                        </input>

                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 sm:top-12.5 top-11.5 -translate-y-1/2 text-xs font-semibold text-gray-600 hover:text-red-600 focus:outline-none">
                            {showPassword ? <EyeSlashIcon className="w-5 h-5"></EyeSlashIcon> : <EyeIcon className="w-5 h-5"></EyeIcon> }
                        </button>

                        <a href="/forgot-password" className="text-xs text-blue-900 hover:underline">
                        Forgot Password?
                        </a>
                    </div>

                <button type="submit" disabled={loading} className="w-full bg-gray-700 hover:bg-gray-400 hover:text-black text-gray-50 sm:p-3 p-3 rounded-md transition-colors relative items-center disabled:opacity-50 flex justify-center">
                    {loading ? 
                    <span className="flex place-items-center">
                        Signing In
                    <svg className="animate-spin h-7 w-8 ml-1.5  text-gray-50"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24">

                        <circle className="opacity-25 justify-center"
                        cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                            
                        </path>
                    </svg>
                    </span> : isSignUp ? '' : <span className="flex sm:text-[16px] text-xs"><ArrowLeftEndOnRectangleIcon className="sm:w-5 sm:h-5 w-4 h-4 mr-1" />Sign In</span>}
                </button>
            </form>

            <div className="mt-6 flex justify-center sm:text-sm text-xs text-gray-900">
                <span>Don't Have An Account?</span>
                <a href='/user-registration' className='text-blue-900 sm:text-sm text-xs ml-1 hover:underline'><span className="flex"><UserPlusIcon className="sm:w-5 sm:h-5 h-4 w-4 mr-1"></UserPlusIcon><strong>Register Here</strong></span></a>
            </div>
        </div>
        </RotatingBackground>
);
}