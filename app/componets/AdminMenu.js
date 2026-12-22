'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
    Bars3Icon,
    AdjustmentsHorizontalIcon,
    CalendarDaysIcon,
    MegaphoneIcon,
    ArrowUpTrayIcon,
    XMarkIcon,
    BellIcon,
    ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/solid';

export default function AdminMenu({ fileCount = 0, feedbackCount = 0, onUploadFile, onManageFiles, onManageFeedbacks, onOpenBroadcastModal }) {
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleAction = (callback) => {
        setOpen(false);
        if (callback) callback();
    };

    return (
        <div href={menuRef} className='min-w-0 inline-block text-center'>
                <button type="button" onClick={() => setOpen((prev) => !prev)} aria-expanded={open} aria-label="Toggle Menu"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/50 hover:bg-blue-700 text-white text-xs font-bold border border-black/15 shrink-0 whitespace-nowrap">
                    {open ? (
                        <>
                        <XMarkIcon className="w-5 h-5"></XMarkIcon>
                        Close
                        </>
                    ) : (
                        <>
                        <Bars3Icon className="w-5 h-5"></Bars3Icon>
                        Menu
                        </>
                    )}
                </button>

            {open && (
                <div role='menu'
                className='absolute left-0 right-0 mt-2 w-70 items-left z-30 rounded-2xl bg-white/95 dark:bg-zinc-900/70 backdrop-blur-md border border-zinc-200/30 dark:border-zinc-800/50 shadow-lg py-1.5'>
                    <div className='px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400'>
                        Quick Actions
                    </div>

                    <button type='button' role='menuitem' onClick={() => handleAction(onOpenBroadcastModal)}
                    className='w-full px-3.5 py-2 text-left sm:text-sm text-xs text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2.5 transition cursor-pointer'>
                        <MegaphoneIcon className='w-5 h-5 inline-block'></MegaphoneIcon>
                        Send A Notification
                        </button> 

                    <button type='button' role='menuitem' onClick={() => handleAction(onUploadFile)}
                    className='w-full px-3.5 py-2 text-left sm:text-sm text-xs text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2.5 transition cursor-pointer'>
                        <ArrowUpTrayIcon className='w-5 h-5 inline-block'></ArrowUpTrayIcon>
                        Upload A New Material
                        </button> 

                        <div className='px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400'>
                            Manage Portal
                        </div>

                    <button type='button' role='menuitem' onClick={() => handleAction(onManageFiles)}
                    className='w-full px-3.5 py-2 text-left sm:text-sm text-xs text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2.5 transition cursor-pointer'>
                        <AdjustmentsHorizontalIcon className='w-5 h-5 inline-block'></AdjustmentsHorizontalIcon>
                        Manage Uploaded Files <span className='px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-200 text-slate-700'>{fileCount}</span>
                        </button> 

                    <button type='button' role='menuitem' onClick={() => handleAction(onManageFeedbacks)}
                    className='w-full px-3.5 py-2 text-left sm:text-sm text-xs text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2.5 transition cursor-pointer'>
                        <ChatBubbleLeftRightIcon className='w-5 h-5 inline-block'></ChatBubbleLeftRightIcon>
                        Student Feedback <span className='px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-200 text-slate-700'>{feedbackCount > 15 ? '15+' : feedbackCount}</span>
                        </button> 

                        <Link href="/admin/post-activities" role='menuitem' onClick={() => setOpen(false)}
                        className='w-full px-3.5 py-2 sm:text-sm text-xs text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2.5 transition'>
                            <CalendarDaysIcon className='w-5 h-5 inline-block'></CalendarDaysIcon>
                            Manage Activities
                        </Link> 
                </div>
            )}
        </div>
    );
}