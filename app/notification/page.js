'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import RotatingBackground from '../componets/RotatingBackground';
import { BellIcon } from '@heroicons/react/24/solid';

export default function ActivityFeed() {
    const [userId, setUserId] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);

    const toggleDetails = (id) => {
        setExpandedId((prev) => (prev === id ? null : id));
    };
    useEffect(() => {
        let mounted = true;

        const initAuth = async () => {
            const { data, error } = await supabase.auth.getSession();
            if (!mounted) return;
            if (error) {
                console.warn('Auth session error: ', error.message);
            }

            setUserId(data?.session?.user?.id ?? null);
            setLoading(false);
        };

        initAuth();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!mounted) return;
            setUserId(session?.user?.id ?? null);
            setLoading(false);
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    useEffect(() => {
        if (!userId) return;

        const fetchNotifications = async () => {
            setLoading(true);

            console.log('Client URL:', supabase?.supabaseUrl);

            const { data: notifData, error: notifError } = await supabase
            .from('notifications')
            .select('*')
            .or(`user_id.eq.${userId},user_id.is.null`)
            .order('created_at', { ascending: false })
            .limit(30);

            console.log('userId:', userId);
            console.log('notifData:', notifData, 'notifError:', notifError);

            if (notifError) {
                console.warn('fetchNotification error: ', notifError.message, notifError);
                setLoading(false);
                return;
            }

            const { data: readData, error: readError } = await supabase
            .from('notification_reads')
            .select('notification_id')
            .eq('user_id', userId);

            if (readError) {
                console.warn('notification_reads error: ', readError.message);
            }

            const readBroadcastIds = new Set(
                (readData || []).map((r) => r.notification_id)
            );

            const formatted = (notifData || []).map((item) => ({
                ...item,
                isBroadcast: item.user_id === null,
                is_read:
                    item.user_id === null
                        ? readBroadcastIds.has(item.id)
                        : Boolean(item.is_read),
            }));
            setNotifications(formatted);
            setLoading(false);
        };

        fetchNotifications();

        const channel = supabase
        .channel(`realtime-notifications-${userId}`)
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'notifications',
            },
            (payload) => {
                const newItem = payload.new;

                if (!newItem) return;

                if (newItem.user_id === null || newItem.user_id === userId) {
                    setNotifications((prev) => {
                        if (prev.some((row) => row.id === newItem.id)) return prev;
                        return [
                        {
                            ...newItem,
                            isBroadcast: newItem.user_id === null,
                            is_read: false,
                        },
                        ...prev,
                    ];
                });
                }
            }
        )
        .subscribe((status) => {
            if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT'){
                console.warn('Realtime subscription status:', status);
            }
        });

        return () => {
            supabase.removeChannel(channel);
        };
    }, [userId]);

    const markAsRead = async (itemOrId) => {
        const targetItem = 
        typeof itemOrId === 'object' && itemOrId !== null
            ? itemOrId
            : notifications.find((n) => n.id === itemOrId);
        if (!targetItem || targetItem.is_read) return;

        setNotifications((prev) => 
        prev.map((act) => act.id === targetItem.id ? { ...act, is_read: true } : act
    )
    );

        if (targetItem.isBroadcast){
            if (!userId) return;
            const { error } =await supabase.from('notification_reads').upsert({
                user_id: userId,
                notification_id: targetItem.id,
            });
            if (error){
                console.error('Failed to record broadcast read state:', error);
            }
        } else {
            const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('id', targetItem.id);

            if (error) {
                console.error('Failed to mark notification as read:', error);
            }
        }
    };

    const markAllAsRead = async () => {
        if (!userId) return;
        const unreadBroadcast = notifications.filter(
            (a) => a.isBroadcast && !a.is_read
        );

        const hasUnReadPersonal = notifications.some(
            (a) => !a.isBroadcast && !a.is_read
        );

        setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true})));

        if (unreadBroadcast.length > 0) {
            await supabase
            .from('notification_reads').upsert(
                unreadBroadcast.map((b) => ({
                    user_id: userId,
                    notification_id: b.id,
                }))
            );
        }

        if (hasUnReadPersonal) {
            await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('user_id', userId)
            .eq('is_read', false);
        }
    };

    const displayNotifications = 
    filter === 'unread'
    ? notifications.filter((item) => !item.is_read)
    : notifications;

    const formatDate = (input) => {
        const raw = 
            typeof input === 'string' || typeof input === 'number' || input instanceof Date
                ? input
                : input?.created_at ?? input?.createdAt ?? input?.date ?? input?.timestamp;

        if (!raw) {
            console.log('Missing date field on item:', item);
            return 'Just Now';
        }
        
        const parsed = new Date(raw);
        if (Number.isNaN(parsed.getTime())) {
            console.log('Unparseable date value:', raw, 'on item:', item);
            return 'Just Now';
        }

        return parsed.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <RotatingBackground>
            <div className='w-full max-w-2xl mx-auto bg-white/25 dark:zinc-900/90 backdrop-blur-md border border-zinc-200 dark:border-bs-zinc-800 rounded-2xl shadow-sm overflow-hidden'>
                <div className='p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                        <BellIcon className='sm:w-6 sm:h-6 w-4 h-5 text-purple-700 inline-block'></BellIcon>
                        <h2 className='sm:text-lg sm:mr-9 mr-1 text-sm font-semibold text-purple-700'>
                            Notifications
                        </h2>

                        <div className='flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg text-xs font-medium'>
                            <button onClick={() => setFilter('all')}
                            className={`px-2.5 py-1 rounded-md transition ${
                                filter === 'all'
                                ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                                : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                            }`}
                            >
                                All
                            </button>

                            <button onClick={() => setFilter('unread')}
                            className={`px-2.5 py-1 rounded-md transition ${
                                filter === 'unread'
                                ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                                : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                            }`}
                            >
                                Unread
                            </button>
                        </div>
                    </div>

                    <button onClick={markAllAsRead}
                    className='sm:text-xs text-[10px] font-medium text-blue-800 dark:text-blue-800 hover:underline'>
                        Mark All As Read
                    </button>
                </div>

                <div className='divide-y divide-zinc-100 dark:divide-zinc-800 max-h-112.5 overflow-y-auto'>
                    {loading ? (
                        <div className='p-8 text-center sm:text-sm text-xs text-zinc-500'>
                            Loading Notifications...
                        </div>
                    ) : displayNotifications.length === 0 ? (
                        <div className='p-8 text-center sm:text-sm text-xs text-zinc-500'>
                            {filter === 'unread'
                            ? 'No unread notifications.'
                        : 'No new notifications'}
                        </div>
                    ) : (
                        displayNotifications.map((item) => (
                            <div key={item.id} onClick={() => !item.is_read && markAsRead(item.id)}
                            className={`p-4 rounded-xl transition backdrop-blur border border-slate-200/80 space-y-2.5 ${
                                !item.is_read ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                            }`}
                            >
                                <div className='pt-1.5 flex items-start rounded-md gap-2.5 min-w-0'>
                                    <span className={`block w-2 h-2 rounded-full  mt-1 ${
                                        !item.is_read ? 'bg-red-500' : 'bg-transparent'
                                    }`}>
                                        
                                    </span>
                                </div>
                                <div className='flex-1 min-w-0'>
                                    <p className='sm:text-sm text-xs font-medium text-zinc-900 dark:text-purple-900 wrap-break-word min-w-0 flex-1'>
                                        {item.title}
                                    </p>

                                    <div className='flex pt-1 justify-between items-center gap-2 mt-2'>
                                        <span className='text-[11px] text-green-800 dark:text-green-700 whitespace-nowrap'>
                                            {formatDate(item)}.
                                        </span>
                                        <button  onClick={() => {
                                            toggleDetails(item.id);
                                            markAsRead(item);
                                        }}
                                        className='text-[8px] sm:text-[10px] font-medium text-white dark:text-white p-1 sm:p-2 cursor-pointer bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap shrink-0'
                                        >
                                            {expandedId === item.id ? 'Hide Details' : 'View Details'}
                                        </button>
                                        
                                    </div>
                                </div>

                                {expandedId === item.id && (
                                    <div className='mt-3 pt-3 border-t border-slate-200/70 wrap-break-word text-xs sm:text-sm text-black whitespace-pre-line'>
                                        <p>{item.message || 'No additional details available.'}</p>
                                    

                                    {item.link && (
                                        <a
                                        href={
                                            item.link.startsWith('http')
                                                ? item.link
                                                : `/${item.link.replace(/^\/+/, '')}`
                                        }
                                        target={item.link.startsWith('http') ? '_blank' : undefined}
                                        rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                                        className='inline-block font-medium text-sky-600 underline hover:text-sky-800'
                                        >
                                            Open Attached Link
                                        </a>
                                    )}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </RotatingBackground>
    );
}