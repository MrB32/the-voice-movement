'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import RotatingBackground from '@/app/componets/RotatingBackground';
import { CalendarDaysIcon, ClockIcon, MapPinIcon, MagnifyingGlassIcon, SparklesIcon } from '@heroicons/react/24/solid';

export default function ActivitiesPage() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [user, setUser] = useState(null);
    const [authChecking, setAuthChecking] = useState(true);
    const router = useRouter();

    useEffect(() => {
        let mounted = true;
    async function initAuthandData() {
        setAuthChecking(true);
        try {
            const { data, error } = await supabase.auth.getUser();
            if (error) throw error;

            if (!mounted) return;
            const currentUser = data?.user || null;

            if (!currentUser) {
                router.replace('/student-login');
                return;
            }

            setUser(currentUser);
            await fetchActivities();

        } catch (err) {
            if (mounted) {
                router.replace('/student-login');
            }
        } finally {
            if (mounted) setAuthChecking(false);
        }
    }

    initAuthandData();

    const {
        data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!mounted) return;
        const nextUser = session?.user || null;
        
        if (!nextUser) {
            setUser(null);
            setActivities([]);
            router.replace('/student-login');
            return;
        } 

        setUser(nextUser);
        fetchActivities();
    });

    return () => {
        mounted = false;
        subscription?.unsubscribe();
    };
}, [router]);

    async function fetchActivities() {
        setLoading(true);
        try {
            const { data, error } = await supabase
            .from('activities')
            .select('*')
            .order('event_date', { ascending: true });

            if (error) throw error;
            setActivities(data || []);
        } catch (err) {
            console.error('Error fetching avtivities:', err.message);
        } finally {
            setLoading(false);
        }
    }

    const today = new Date().toISOString().split('T')[0];

    const categories = ['All', ...new Set(activities.map((a) => a.category || 'General'))];

    const filteredActivities = activities.filter((item) => {
        const matchesSearch =
            item.title?.toLowerCase().includes(search.toLowerCase()) || 
            item.description?.toLowerCase().includes(search.toLowerCase()) ||
            item.location?.toLowerCase().includes(search.toLowerCase());

        const matchesCategory = 
            selectedCategory === 'All' || (item.category || 'General') === selectedCategory;
        return matchesSearch && matchesCategory;
    });
    
    const upcomingActivities = filteredActivities.filter((a) => a.event_date >= today);
    const pastActivities = filteredActivities
        .filter((a) => a.event_date < today)
        .reverse();

    if (authChecking || !user) {
        return (
            <RotatingBackground>
                <div className='mx-auto flex min-h-[60vh] w-full max-w-5xl items-center justify-center p-4'>
                    <div className='rounded-2xl bg-white/85 p-8 flex flex-col items-center gap-3 shadow-sm'>
                        <div className='h-9 w-9 animate-spin rounded-full border-4 border-blue-200 border-t-blue-800'></div>
                        <p className='text-sm font-semibold text-gray-700'>
                            Checking Student Session...
                        </p>
                    </div>
                </div>
            </RotatingBackground>
        );
    }
        return (
            <RotatingBackground>
                <div className='mx-auto flex w-full min-w-0 max-w-5xl flex-col space-y-5 sm:p-6'>
                    <section className='rounded-2xl bg-white/25 backdrop-blur-xs p-5 sm:p-8 text-center shadow-md border border-white/60'>
                        <div className='mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-900'>
                            <SparklesIcon className='h-4 w-4 shrink-0'></SparklesIcon>
                            <span>STUDENT ENGAGEMENT & EVENTS</span>
                        </div>
                        <h1 className='text-xl sm:text-3xl font-extrabold text-blue-950 tracking-tight'>
                            THE VOICE MOVEMENT ACTIVITIES
                        </h1>
                        <p className='mt-1.5 text-xs sm:text-sm text-gray-700 max-w-xl mx-auto'>
                            Stay updated on upcoming meetings, academic workshops, outreach programs, and campus events.
                        </p>
                    </section>

                    <section className='rounded-2xl bg-white/85 backdrop-blur-xs p-3 sm:p-4 shadow-sm border border-white/60 flex flex-col sm:flex-row gap-3'>
                        <div className='relative flex-1 min-w-0'>
                            <MagnifyingGlassIcon className='h-4 w-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none'></MagnifyingGlassIcon>
                            <input className='w-full min-w-0 rounded-xl border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-600 focus:outline-none' 
                            type='text' value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Search for an activity or venue'></input>
                        </div>

                        <select className='min-w-0 rounded-xl border border-gray-300 bg-white py-2 px-3 font-semibold text-sm text-gray-900 placeholder-gray-400 focus:border-blue-600 focus:outline-none appearance-none' 
                            type='text' value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Search for an activity or venue'>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat === 'All' ? 'All Categories' : cat}
                                    </option>
                                ))}
                            </select>
                    </section>

                    {loading ? (
                        <div className='rounded-2xl bg-white/85 p-10 flex flex-col items-center justify-center gap-3 shadow-sm'>
                            <div className='h-9 w-9 animate-spin rounded-full border-4 border-blue-200 border-t-blue-800'></div>
                            <p className='text-sm font-semibold text-gray-700'>Loading Activities...</p>
                        </div>
                    ) : (
                        <>
                            <section className='space-y-3'>
                                <h2 className='text-base sm:text-lg font-extrabold items-center text-center text-blue-950 bg-white/80 backdrop-blur-xs inline-block px-3 py-1.5 rounded-xl shadow-xs'>
                                    Upcoming Activities ({upcomingActivities.length})
                                </h2>

                                {upcomingActivities.length === 0 ? (
                                    <div className='rounded-2xl bg-white/85 p-6 text-center text-sm text-gray-600 shadow-sm'>
                                        No upcoming activities posted yet. Check back soon!
                                    </div>
                                ) : (
                                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                        {upcomingActivities.map((activity) => (
                                            <article key={activity.id} 
                                            className='rounded-2xl bg-white/90 backdrop-blur-xs p-4 sm:p-5 shadow-md border-l-4 border-blue-700 flex flex-col justify-between space-y-3'>
                                                <div className='space-y-2'>
                                                    <div className='flex items-center justify-between gap-2'>
                                                        <span className='inline-block rounded-full bg-blue-100 text-blue-900 text-[11px] font-bold px-2.5 py-0.5'>
                                                            {activity.category || 'General'}
                                                        </span>

                                                        <span className='text-xs font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full'>
                                                            Upcoming
                                                        </span>
                                                    </div>

                                                    <h3 className='text-base sm:text-lg text-center font-bold text-gray-900'>
                                                        {activity.title}
                                                    </h3>

                                                    <p className='text-xs sm:text-sm text-gray-700 leading-relaxed'>
                                                        {activity.description}
                                                    </p>
                                                </div>

                                                <div className='pt-2 border-t border-gray-200 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold text-gray-700'>
                                                    <span className='inline-flex items-center gap-1'>
                                                        <CalendarDaysIcon className='h-4 w-4 text-blue-700 shrink-0'></CalendarDaysIcon>
                                                        {new Date(activity.event_date + 'T00:00:00').toLocaleDateString('en-GB', {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            year: 'numeric'
                                                        })}
                                                    </span>

                                                    {activity.event_time && (
                                                        <span className='inline-flex items-center gap-1'>
                                                            <ClockIcon className='w-4 h-4 text-blue-700 shrink-0'></ClockIcon>
                                                            {activity.event_time}
                                                        </span>
                                                    )}

                                                    {activity.location && (
                                                        <span className='inline-flex items-center gap-1'>
                                                            <MapPinIcon className='w-4 h-4 text-blue-700 shrink-0'></MapPinIcon>
                                                            {activity.location}
                                                        </span>
                                                    )}
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </section>                   
                            <section>
                            {pastActivities.length > 0 && (
                                <section className='space-y-3 pt-2'>
                                    <h2 className='text-base sm:text-lg font-extrabold text-gray-800 bg-white/80 backdrop-blur-xs inline-block px-3.5 py-1.5 rounded-xl shadow-xs'>
                                        Past Activities ({pastActivities.length})
                                    </h2>

                                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                        {pastActivities.map((activity) => (
                                            <article key={activity.id} 
                                            className='rounded-2xl bg-white/80 backdrop-blur-xs p-4 sm:p-5 shadow-md border-l-4 border-blue-700 flex flex-col justify-between space-y-2 opacity-90'>
                                                <div className='space-y-2'>
                                                    <div className='flex items-center justify-between gap-2'>
                                                        <span className='inline-block rounded-full bg-gray-200 text-gray-800 text-[11px] font-bold px-2.5 py-0.5'>
                                                            {activity.category || 'General'}
                                                        </span>

                                                        <span className='text-[11px] font-semibold text-gray-500'>
                                                            Completed
                                                        </span>
                                                    </div>

                                                    <h3 className='text-base sm:text-lg text-center font-bold text-gray-800'>
                                                        {activity.title}
                                                    </h3>

                                                    <p className='text-xs sm:text-sm text-gray-600'>
                                                        {activity.description}
                                                    </p>
                                                </div>

                                                <div className='pt-2 border-t border-gray-200 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-gray-600'>
                                                    <span className='inline-flex items-center gap-1'>
                                                        <CalendarDaysIcon className='h-4 w-4 shrink-0'></CalendarDaysIcon>
                                                        {new Date(activity.event_date + 'T00:00:00').toLocaleDateString('en-GB', {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            year: 'numeric'
                                                        })}
                                                    </span>

                                                    {activity.location && (
                                                        <span className='inline-flex items-center gap-1'>
                                                            <MapPinIcon className='w-4 h-4 text-blue-700 shrink-0'></MapPinIcon>
                                                            {activity.location}
                                                        </span>
                                                    )}
                                                </div>
                                            </article>                                      
                                        ))}
                                    </div>
                                </section>
                            )}
                            </section>
                        </>
                    )}
                </div>
            </RotatingBackground>
        );
    }