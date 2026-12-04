'use client';
import { ExclamationTriangleIcon, HandThumbUpIcon, ArrowPathIcon } from '@heroicons/react/24/solid';
import { useState } from 'react';

export default function Alert({ message, title, onOk}) {
    const handleYes = () => {
        onOk();
    };

    return (
        <div className="fixed inset-0 flex backdrop-blur-xs transition-all items-center justify-center bg-black-50 z-50 p-4">
            <div className="bg-gray-200 border-gray-100 p-5 rounded-xl shadow-lg w-full max-w-sm text-center space-y-2">
                <ExclamationTriangleIcon className="w-12 h-10 animate-pulse mx-auto text-red-500" />
                <p className="font-extrabold text-red-800 text-xl">{title}</p>
                <p className="text-sm font-semibold text-gray-800">{message}</p>
                    <div className="flex space-x-6 justify-center pt-1">
                        <button
                            onClick={handleYes}
                            className="px-4 py-2 bg-blue-500 hover:text-shadow-mist-300 hover:drop-shadow-2xl hover:border-2 hover:shadow-sm hover:border-green-500 text-white rounded-lg transition shadow-sm hover:bg-blue-800 flex font-semibold text-xs"
                        >
                            Retry
                            <ArrowPathIcon className="w-4 h-4 inline-block ml-1 " />
                        </button>
                    </div>
            </div>
        </div>
    );
}