'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { EnvelopeIcon, EyeSlashIcon,PhoneIcon, EyeIcon, LockClosedIcon, ArrowLeftEndOnRectangleIcon, UserPlusIcon, UserIcon } from '@heroicons/react/24/solid';
import Image from 'next/image';
import SuccessAlert from '../componets/SuccesAlert';
import ErrorAlert from '../componets/errorAlert';
import RotatingBackground from '../componets/RotatingBackground';

export default function StudentAuth() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [regAlert, setRegAlert] = useState(false);
  const [errorAlert, setErrorAlert] = useState(false);
  const router = useRouter();
  const handleAuth = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password !== confirmPassword) {
        setMessage(true);
        return;
    } else if (errorMsg) {
        setErrorMsg(true);
    }
    setLoading(true);
    
    try {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: `${window.location.origin}/student-login`,
                data: {
                    full_name: fullName.trim(),
                    phone_number: phone.trim(),
                },
            },
        });
        if (error) throw error;

        if (data?.error) {
            const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
                id: data.user.id,
                full_name: fullName.trim(),
                phone_number: phone.trim(),
                email: email.trim(),
            });

            if (profileError) {
                console.warn('Profile table async warning:', profileError.message);
            }
        }

        setRegAlert(true);
        setFullName('');
        setPhone('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
    } catch (err) {
        setErrorAlert(true);
        setErrorMsg(err.message);
    } finally {
        setLoading(false);
    }
};


return (
    <RotatingBackground>
        <div className="max-w-md mx-auto bg-gray-100/70 sm:p-8 p-5 rounded-xl drop-shadow-2xl shadow-md border border-gray-100">

            <Image src="/logo.jpg" alt="THE VOICE MOVEMENT" width={70} height={100}
            className="rounded-md object-cover flex justify-center sm:w-18 w-13 mx-auto border-2 border-gray-100 shadow-sm animate-bounce" style={{animationDuration: '3s'}}>
            </Image>
            <h2 className="sm:text-2xl text-xl font-bold text-center text-gray-600 mb-6">
                Student Registration
            </h2>

            <form onSubmit={handleAuth} className="space-y-4">

                <div>
                    <label className="flex space-y-1.5">
                        <UserIcon className="sm:w-5 sm:h-5 h-4 w-4 text-slate-400"></UserIcon>
                        <span className="block text-xs sm:text-sm font-semibold ml-1 text-gray-700 mb-1">Full Name</span>
                    </label>
                    <input type="text" placeholder='Enter Your Full Names' value={fullName} onChange={(e) => setFullName(e.target.value)} required 
                    className="w-full p-2.5 pr-12 shadow-[inset_0_3px_8px_rgba(15,23,42,0.16),inset_0_-2px_5px_rgba(255,255,255,0.8)] focus:bg-white hover:bg-white border border-slate-900/10 rounded-md text-gray-900 bg-gray-200 ring-2 ring-gray-50 outline-none" />
                </div>

                <div>
                    <label className="flex space-y-1.5">
                        <PhoneIcon className="sm:w-5 sm:h-5 h-4 w-4 text-slate-400"></PhoneIcon>
                        <span className="block text-xs sm:text-sm font-semibold ml-1 text-gray-700 mb-1">Phone Number</span>
                    </label>
                    <input type="tel" placeholder="e.g. +260 950 12345678" maxLength={13} value={phone} onChange={(e) => setPhone(e.target.value)} required 
                    className="w-full p-2.5 pr-12 focus:bg-white shadow-[inset_0_3px_8px_rgba(15,23,42,0.16),inset_0_-2px_5px_rgba(255,255,255,0.8)] hover:bg-white  border-slate-900/10  rounded-md text-gray-900 bg-gray-200  ring-2 ring-gray-50 outline-none" />
                </div>

                <div>
                    <label className="flex space-y-1.5">
                        <EnvelopeIcon className="sm:w-5 sm:h-5 h-4 w-4 text-slate-400"></EnvelopeIcon>
                        <span className="block text-xs sm:text-sm font-semibold ml-1 text-gray-700 mb-1">Email</span>
                    </label>
                    <input type="email" id='email' placeholder="e.g. example@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} required 
                    className="w-full p-2.5 pr-12  focus:bg-white shadow-[inset_0_3px_8px_rgba(15,23,42,0.16),inset_0_-2px_5px_rgba(255,255,255,0.8)] hover:bg-white  border-gray-50 rounded-md text-gray-900 bg-gray-200 ring-2 ring-gray-50 outline-none" />
                </div>

                    <div className="relative">
                        <label className="flex mb-1">
                            <LockClosedIcon className="sm:w-5 sm:h-5 h-4 w-4 text-slate-400"></LockClosedIcon>
                            <span className="block text-xs sm:text-sm font-semibold ml-1 text-gray-700 mb-1">Password</span>
                        </label>
                        <input type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder='Create A Strong Password'
                        className="w-full p-2.5 pr-12 focus:bg-white shadow-[inset_0_3px_8px_rgba(15,23,42,0.16),inset_0_-2px_5px_rgba(255,255,255,0.8)] hover:bg-white  border-gray-50 rounded-md text-gray-900 bg-gray-200 ring-2 ring-gray-50 outline-none">
                        </input>

                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 sm:top-12.5 top-12 -translate-y-1/2 text-xs font-semibold text-gray-600 hover:text-red-600 focus:outline-none">
                            {showPassword ? <EyeSlashIcon className="w-5 h-5"></EyeSlashIcon> : <EyeIcon className="w-5 h-5"></EyeIcon> }
                        </button>

                        <label className="flex mb-1 mt-4">
                            <LockClosedIcon className="sm:w-5 sm:h-5 h-4 w-4 text-slate-400"></LockClosedIcon>
                            <span className="block text-xs sm:text-sm font-semibold ml-1 text-gray-700 mb-1">Confirm Password</span>
                        </label>
                        <input type={showPassword2 ? 'text' : 'password'} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder='Confirm Your Strong Password'
                        className="w-full p-2.5 pr-12 focus:bg-white shadow-[inset_0_3px_8px_rgba(15,23,42,0.16),inset_0_-2px_5px_rgba(255,255,255,0.8)] hover:bg-white  border-gray-50 rounded-md text-gray-900 bg-gray-200 ring-2 ring-gray-50 outline-none">
                        </input>

                        <button type="button" onClick={() => setShowPassword2(!showPassword2)}
                        className="absolute right-3 sm:top-34.5 top-33 -translate-y-1/2 text-xs font-semibold text-gray-600 hover:text-red-600 focus:outline-none">
                            {showPassword2 ? <EyeSlashIcon className="w-5 h-5"></EyeSlashIcon> : <EyeIcon className="w-5 h-5"></EyeIcon> }
                        </button>
                    </div>

                <button type="submit" disabled={loading} className="w-full bg-gray-700 hover:bg-gray-400 hover:text-black text-gray-50 sm:p-3 p-3 rounded-md transition-colors relative items-center disabled:opacity-50 flex justify-center">
                    {loading ? 
                    <span className="flex place-items-center">
                        Creating Account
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
                    </span> : <span className="flex text-xs sm:text-[16px]"><UserPlusIcon className="sm:w-5 sm:h-5 h-4 w-4 mr-1"></UserPlusIcon> Create Account</span>}
                </button>
            </form>

            <div className="mt-6 flex justify-center text-xs sm:text-sm text-gray-900">
                <span>Already Have An Accout?</span>
                <a href='/student-login' className='text-blue-900 ml-1 hover:underline'><strong><span className="flex"><ArrowLeftEndOnRectangleIcon className="sm:w-5 sm:h-5 h-4 w-4 mr-1" />Sign In</span></strong></a>
            </div>

            {regAlert && (
                <SuccessAlert
                title="Registration Successful!"
                message="You've been registered successfully. Please check your email to verify your account."
                onOk={() => setRegAlert(false)}></SuccessAlert>
            )}

            {errorAlert && (
                <ErrorAlert
                title="Oops!"
                message={'Session failed: ' + errorMsg + '. Please retry'}
                onOk={() => {
                    setErrorAlert(false);     
                    router.push('/user-registration');           
                }}></ErrorAlert>
            )}


            {message && (
                <ErrorAlert
                title="Password Mismatch!"
                message="Passwords didn't match. Please check if the Password you confirmed match the first one you entered."
                onOk={() => {
                    setMessage(false);
                }}></ErrorAlert>
            )}
        </div>
    </RotatingBackground>
    );
    
}
