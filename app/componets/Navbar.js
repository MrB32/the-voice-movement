'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import {
    Bars3Icon,
    XMarkIcon,
    HomeIcon,
    CalendarDaysIcon,
    BellIcon,
    ShieldCheckIcon,
} from '@heroicons/react/24/solid';
export default function Navbar({ unreadCount = 0 }) {
    const [liveUnreadCount, setLiveUnreadCount] = useState(unreadCount);
    const [menuOpen, setMenuOpen] = useState(false);
    const pathname = usePathname();
    const navItems = [
        { name: 'Home', href: '/', icon: HomeIcon },
        { name: 'Notifications', href: '/notification', badge: unreadCount, icon: BellIcon },
        { name: 'Activities', href:'/activities', icon: CalendarDaysIcon },
        { name: 'Admin Portal', href: '/admin', icon: ShieldCheckIcon },
    ];

    useEffect(() => {
        let mounted = true;

        async function checkUnredNotifications() {
            try {
                const {
                    data: { user },
                } = await supabase.auth.getUser();

                if (!mounted) return;
                if (!user) {
                    setLiveUnreadCount(0);
                    return;
                }

                if (pathname === '/notification') {
                    if (typeof window !== 'undefined') {
                        localStorage.setItem('tvm_last_seen_notification', new Date().toISOString());
                    }
                    setLiveUnreadCount(0);
                    return;
                }

                const lastSeen = 
                    typeof window !== 'undefined'
                        ? localStorage.getItem('tvm_last_seen_notification')
                        : null;

                let query = supabase
                    .from('notifications')
                    .select('*', { count: 'exact', head: true });

                if (lastSeen) {
                    query = query.gt('created_at', lastSeen);
                }

                const { count, error } = await query;
                if (error) throw error;

                if (mounted) {
                    setLiveUnreadCount(count || 0);
                }
            } catch (err) {
                if (mounted) {
                    setLiveUnreadCount(0);
                }
            }
        }

        checkUnredNotifications();

        const {
            data:  { subscription },
        } = supabase.auth.onAuthStateChange(() => {
            checkUnredNotifications();
        });

        return () => {
            mounted = false;
            subscription?.unsubscribe();
        };
    }, [pathname, unreadCount]);

    return (
        <header className="sticky top-0 z-40 w-full bg-blue-950/95 backdrop-blur-md text-white shadow-md border-b border-blue-900">
            <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
                <Link href="/" onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <Image src="/logo.jpg" alt=" TE VOICE MOVEMENT" width={40} height={40}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-md object-cover border animate-bounce border-blue-400 shrink-0" style={{ animationDuration: '3s' }}></Image>
                    <span className="font-extrabold text-xs sm:text-lg tracking-wide truncate">
                        THE VOICE MOVEMENT
                        <p className="sm:text-[9px] text-[6px] text-center items-center justify-center">Empowering education through accessible<br></br> study materials.</p>
                    </span>
                </Link>

                <nav className="hidden md:flex items-center gap-2">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        const showBadge = item.href === '/notification' && liveUnreadCount > 0;

                        return (
                            <Link
                            key={item.name}
                            href={item.href}
                            onClick={() => {
                                setMenuOpen(false);
                                if (item.href === '/notification' && typeof window !== 'undefined') {
                                    localStorage.setItem('tvm_last_seen_notification', new Date().toISOString());
                                    setLiveUnreadCount(0);
                                }
                            }}
                            className={`relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap ${
                                isActive
                                    ? 'bg-blue-700 text-white'
                                    : 'text-blue-100 hover:bg-blue-900'
                            }`}>
                                <Icon className="w-4 h-4 shrink-0"></Icon>
                                <span>{item.name}</span>
                                {showBadge && (
                                    <span className="ml-0.5 inline-flex min-w-4.5 h-4.5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-extrabold text-white">
                                        {liveUnreadCount > 99 ? '99+' : liveUnreadCount}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <button type="button" onClick={() => setMenuOpen((prev) => !prev)} aria-expanded={menuOpen} aria-label="Toggle Menu"
                className="md:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-700 text-white text-xs font-bold border border-e-blue-700 shrink-0 whitespace-nowrap">
                    {menuOpen ? (
                        <>
                        <XMarkIcon className="w-5 h-5"></XMarkIcon>
                        </>
                    ) : (
                        <>
                        <Bars3Icon className="w-5 h-5"></Bars3Icon>
                        </>
                    )}
                </button>
            </div>

            {menuOpen && (
                <nav className="md:hidden bg-blue-950 border-t border-blue-900 px-3 py-3 space-y-1.5 shadow-xl">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        const showBadge = item.href === '/notification' && liveUnreadCount > 0;

                        return (
                            <Link
                            key={item.name}
                            href={item.href}
                            onClick={() => {
                                setMenuOpen(false);
                                if (item.href === '/notification' && typeof window !== 'undefined') {
                                    localStorage.setItem('tvm_last_seen_notification', new Date().toISOString());
                                    setLiveUnreadCount(0);
                                }
                            }}
                            className={`relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap ${
                                isActive
                                    ? 'bg-blue-700 text-white'
                                    : 'text-blue-100 hover:bg-blue-900'
                            }`}>
                                <Icon className="w-4 h-4 shrink-0"></Icon>
                                <span>{item.name}</span>
                                {showBadge && (
                                    <span className="ml-0.5 inline-flex min-w-4.5 h-4.5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-extrabold text-white">
                                        {liveUnreadCount > 99 ? '99+' : liveUnreadCount}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            )}
        </header>
    );
}