'use client'

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { EnvelopeIcon } from "@heroicons/react/24/solid";
import Image from "next/image";
import SuccessAlert from "../componets/SuccesAlert";
import RotatingBackground from "../componets/RotatingBackground";

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleResetRequest = async (e) => {
        e.preventDefault();
        setLoading(true)
        setMessage('');
        setError('');

        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`,
        });

        if (resetError) {
            setError(resetError.message);
        } else {
            setMessage(true);
        }

        setLoading(false);
    };

    return (
        <RotatingBackground>
            <div className="max-w-md mx-auto items-center p-6 bg-gray-100/70 rounded-xl drop-shadow-amber-100 shadow-md border border-gray-100">
                <Image src="/logo.jpg" alt="THE VOICE MOVEMENT" width={70} height={5}
                className="rounded-md animate-bounce object-cover sm:w-18 w-13 flex justify-center mx-auto border-2 drop-shadow-2xl shadow-sm" style={{animationDuration: '3s'}}>
                </Image>
                <h1 className="sm:text-2xl text-xl justify-center text-center font-bold text-gray-600 mb-2">Reset Password</h1>
                <p className="text-center sm:text-sm text-xs text-gray-600 mb-6">
                    Enter your Email and we'll send you a link to reset your password.
                </p>

                <span className="animate-pulse">
                    {message && <div className="p-3 mb-4 text-sm text-green-700 bg-green-100 rounded-md font-medium">{message}</div>}
                    {error && <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-md font-medium">{error}</div>}
                </span>

                <form onSubmit={handleResetRequest} className="space-y-4">
                    <div>
                    <label className="flex space-y-1.5">
                        <EnvelopeIcon className="sm:w-5 sm:h-5 w-4 h-4 text-slate-400"></EnvelopeIcon>
                        <span className="block text-xs sm:text-sm font-semibold ml-1 text-gray-700 mb-1">Email</span>
                    </label>
                        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="e.g. example@gmail.com"
                        className="w-full text-sm p-2.5 pr-12 mb-3 shadow-[inset_0_3px_8px_rgba(15,23,42,0.16),inset_0_-2px_5px_rgba(255,255,255,0.8)] hover:bg-white focus:bg-white  border-gray-800 rounded-md text-gray-900 bg-gray-200 ring-2 ring-gray-50 outline-none">
                        </input>
                    </div>

                    <button type="submit" disabled={loading} 
                    className="w-full text-sm bg-gray-700 hover:bg-gray-400 text-white hover:text-black font-bold py-2.5 rounded-md transition disabled:opacity-50 relative items-center flex justify-center"> 
                        {loading ?
                    <span className="flex place-items-center">              
                    Sending Link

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
                    </span>
                    : 'Send Reset Link'}
                    </button>
                </form>

                {message && (
                    <SuccessAlert
                    title="Link Sent!"
                    message="Password reset link has been sent to the email. Please check your Email inbox to Reset the password."
                    onOk={() => setMessage(false)}></SuccessAlert>
                )}
            </div>
        </RotatingBackground>
    );
}
