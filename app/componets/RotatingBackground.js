'use client';
import { useState, useEffect } from "react";

const BACKGROUND_IMAGES = [
    '/bg-1.jpg',
    '/bg-2.jpg',
    '/bg-3.jpg',
    '/bg-4.jpg',
    '/bg-5.jpg',
];

export default function RotatingBackground({ children }) {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % BACKGROUND_IMAGES.length);
        }, 9000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="relative min-h-screen w-full max-w-full overflow-x-hidden">
            <div className="fixed inset-0 -z-10 overflow-hidden">
                {BACKGROUND_IMAGES.map((src, index) => (
                    <div
                    key={src}
                    className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${
                        index === currentIndex ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{ backgroundImage: `url('${src}')` }}>
                    </div>
                ))}

                <div className="absolute inset-0 bg-white/40 backdrop-blur-[3px]"></div>
            </div>

            <div className="relative z-10 min-h-screen w-full">
                {children}
            </div>
        </div>
    );
}