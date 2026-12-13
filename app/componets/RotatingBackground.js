  'use client';
  import { useState, useEffect } from "react";
  import { supabase } from "@/lib/supabaseClient";
  
export default function RotatingBackground({ children }) {
    const [bgList, setBgList] = useState(["/default-bg,jpg"]);
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        async function loadActiveBackgrounds() {
        const { data } = await supabase
            .from('site_backgrounds')
            .select('image_url')
            .eq('is_active', true)
            .order("created_at", { ascending: false });

        if (data && data.length > 0) {
            setBgList(data.map((row) => row.image_url));
        }
        }

        loadActiveBackgrounds();
    }, []);

    useEffect(() => {
        if (bgList.length <= 1) return;
        const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % bgList.length);
        }, 9000);
        return () => clearInterval(timer);
    }, [bgList]);

    return (
        <div className="relative min-h-screen w-full overflowx-hidden">
            <div className="pointer-events-none fixed inset-0 -z-10 h-screen w-screen bg-cover bg-center bg-no-repeat transition-all duration-1000"
                style={{ backgroundImage: `url(${bgList[currentIndex]})` }}>
            </div>
            
            <div className="pointer-events-none fixed inset-0 -z-10 bg-black/25 backdrop-blur-[2px]"></div>

            <div className="relative z-10 min-h-screen w-full">
                {children}
            </div>
        </div>
    );
}