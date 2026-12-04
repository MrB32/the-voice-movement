'use client'
import { useEffect } from 'react';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { LockClosedIcon, EyeIcon, EyeSlashIcon, } from '@heroicons/react/24/solid';
import Image from 'next/image';
import StudentAdminConfirm from '../componets/student-adminConfirm';
import ErrorAlert from '../componets/errorAlert';
import SuccessAlert from '../componets/SuccesAlert';
import RotatingBackground from '../componets/RotatingBackground';

export default function ResetPassword() {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [hasSession, setHasSession] = useState(false);
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [SignInConfirm, setSignInConfirm] = useState(false);

    useEffect(() => {
        const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === 'PASSWORD_RECOVERY' || session) {
                setHasSession(true);
                setError('');
            } else if (!session) {
                setError(<span>Auth Session Missing or Recovery Link Expired. Please click below <a href="/forgot-password" className="flex ring-2 ring-gray-50 drop-shadow-2xl shadow-sm hover: bg-gray-600 transition flex-justify p-1.5 ml-35 mt-2.5 rounded-md absolute text-white animate-bounce" style={{ animationDuration: '1s' }}>CLICK HERE</a> to request a new link.</span>);
            }
        });

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, []);

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        setMessage('');

        if (newPassword !== confirmPassword) {
        setError(true);
        return;
        }
        setLoading(true);
        
        setError('');

        try {
            const { data, error } = await supabase.auth.updateUser({
                password: newPassword,
            });

            if (error) throw error;

            setMessage(true);
            setSignInConfirm(true);
        } catch (err) {
            setError(err.message || 'Failed To Update Password.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <RotatingBackground>
        <div className="max-w-md mx-auto mt-16 p-6 bg-gray-100 rounded-xl shadow-md border border-gray-100">
            <Image src="/logo.jpg" alt="THE VOICE MOVEMENT" width={70} height={10}
            className="rounded-md animate-bounce object-cover flex justify-center mx-auto drop-shadow-2xl shadow-sm" style={{animationDuration: '3s'}}>
            </Image>

            <h1 className="text-2xl font-bold text-gray-700 text-center mb-2">
                Set New Password
            </h1>
            <p className="text-sm text-gray-600 text-center mb-6">
                Enter Your New Secure Password Below
            </p>

            <span className="animate-pulse justify-center items-center text-center">
                {message && <div className="p-3 mb-4 text-sm text-green-700 bg-green-100 rounded-md font-medium">{message}</div>}
                {error && <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-md font-medium">{error}</div>}
            </span>

            <form onSubmit={handlePasswordUpdate} className="space-y-4">
                <div className="relative w-full">
                    <label className="flex space-y-1.5">
                        <LockClosedIcon className="sm:w-5 sm:h-5 h-4 w-4 text-slate-400"></LockClosedIcon>
                        <span className="block sm:text-sm text-xs font-semibold ml-1 text-gray-700 mb-1">Password</span>
                    </label>
                    <input type={showPassword ? 'text' : 'password'} required value={newPassword} minLength={6} onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter Your New Password"
                    className="w-full p-2.5 mb-4 pr-12 shadow-[inset_0_3px_8px_rgba(15,23,42,0.16),inset_0_-2px_5px_rgba(255,255,255,0.8)] hover:bg-white focus:bg-white  border-gray-800 rounded-md text-gray-900 bg-gray-200 ring-2 ring-gray-50 outline-none">
                    </input>

                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-12 -translate-y-1/2 text-xs font-semibold text-gray-600 hover:text-red-600 focus:outline-none">
                        {showPassword ? <EyeSlashIcon className='w-5 h-5'></EyeSlashIcon> : <EyeIcon className='w-5 h-5'></EyeIcon> }
                    </button>

                    <label className="flex space-y-1.5">
                        <LockClosedIcon className="sm:w-5 sm:h-5 h-4 w-4 text-slate-400"></LockClosedIcon>
                        <span className="block text-xs sm:text-sm font-semibold ml-1 text-gray-700 mb-1">Confirm Password</span>
                    </label>
                    <input type={showPassword ? 'text' : 'password'} required value={confirmPassword} minLength={6} onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Please Confirm Your New Password"
                    className="w-full p-2.5 mb-4 pr-12 shadow-[inset_0_3px_8px_rgba(15,23,42,0.16),inset_0_-2px_5px_rgba(255,255,255,0.8)] hover:bg-white focus:bg-white  border-gray-800 rounded-md text-gray-900 bg-gray-200 ring-2 ring-gray-50 outline-none">
                    </input>

                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-34 -translate-y-1/2 text-xs font-semibold text-gray-600 hover:text-red-600 focus:outline-none">
                        {showPassword ? <EyeSlashIcon className='w-5 h-5'></EyeSlashIcon> : <EyeIcon className='w-5 h-5'></EyeIcon> }
                    </button>
                </div>

                <button type="submit" disabled={loading}
                className="w-full bg-gray-700 hover:bg-gray-400 text-white hover:text-black font-bold py-2.5 rounded-md transition disabled:opacity-50 flex relative items-center justify-center">
                    {loading ? 
                    <span className="flex items-center justify-center">
                        Updating Your Password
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
                </span>  : 'Update Password'}
                </button>
            </form>

                 {SignInConfirm && (
                <StudentAdminConfirm
                    title="Password reset successful!"
                    message="Please confirm so that we redirect you."
                    question="Are you a Student or an Admin on this platiform?"
                    onYes={() => {
                        router.push('/student-login');
                    }}
                    onNo={() => {
                        router.push('/admin-login');
                    }}
                />
            )}

            {error && (
                <ErrorAlert
                title="Password Error!"
                message="Please check your passwords. Make sure that they match, and have at least one Uppercase, symbol, and a number."
                onOk={() => setError(false)}></ErrorAlert>
            )}

            {message && (
                <SuccessAlert
                title="Password Changed Successfully!"
                message="You have changed your password successfully. Click OK to proceed."
                onOk={() => setMessage(false)}></SuccessAlert>
            )}
        </div>
        </RotatingBackground>
    );
}