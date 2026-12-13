'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { CalendarDaysIcon, ClockIcon, MapPinIcon, TrashIcon, PlusCircleIcon, } from '@heroicons/react/24/solid';
import RotatingBackground from '@/app/componets/RotatingBackground';

export default function AdminActivitiesManager() {
    const [activities, setActivities] = useState([]);
    const [loadingList, setLoadingList] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [eventDate, setEventDate] = useState('');
    const [eventTime, setEventTime] = useState('');
    const [location, setLocation] = useState('');
    const [category, setCategory] = useState('General');
    const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchActivities();
    }, []);

    async function fetchActivities() {
        setLoadingList(true);
        try {
            const { data, error } = await supabase
            .from('activities')
            .select('*')
            .order('event_date', { ascending: true });

            if (error) throw error;
            setActivities(data || []);
        } catch (err) {
            console.error('Failed to load avtivities:', err.message);
        } finally {
            setLoadingList(false);
        }
    }

    async function handlePostActivity(e) {
        e.preventDefault();
        if (!title.trim() || !description.trim() || !eventDate) return;

        setSubmitting(true);
        setStatusMsg({ type: '', text: '' });

        try {
            const { error } = await supabase.from('activities').insert([
                {
                    title: title.trim(),
                    description: description.trim(),
                    event_date: eventDate,
                    event_time: eventTime.trim() || null,
                    location: location.trim() || null,
                    category,
                },
            ]);

            if (error) throw error;

            setTitle('');
            setDescription('');
            setEventDate('');
            setEventTime('');
            setLocation('');
            setCategory('General');
            setStatusMsg({ type: 'success', text: 'Activity posted successfully!' });
            await fetchActivities();
        } catch (err) {
            setStatusMsg({
                type: 'error',
                text: err.message || 'Failed to post activity.',
            });
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDeleteActivity(id) {
        setDeletingId(id);
        setStatusMsg({ type: '', text: '' });

        try {
            const { error } = await supabase
                .from('activities')
                .delete()
                .eq('id', id);

            if (error) throw error;

            setActivities((prev) => prev.filter((item) => item.id !== id));
            setStatusMsg({ type: 'success', text: 'Activity deleted.' });
        } catch (err) {
            setStatusMsg({
                type: 'error',
                text: err.message || 'Failed to delete activity.',
            });
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <RotatingBackground>
            <section className='w-full min-w-0 rounded-2xl bg-white/90 p-4 sm:p-6 shadow-md border border-gray-200 space-y-6'>
                <div className='border-b border-gray-200 pb-3 sm:pb-4 justify-center items-center flex flex-col gap-1 sm:gap-2'>
                    <h2 className='text-lg sm:text-xl font-extrabold text-blue-950 flex items-center justify-center text-center gap-2'>
                        <CalendarDaysIcon className='sm:h-6 sm:w-6 w-5 h-5 text-blue-700 shrink-0'></CalendarDaysIcon>
                        <span>Manage Activities & Events</span>
                    </h2>

                    <p className='text-xs sm:text-sm text-gray-600 mt-0.5'>
                        Publish Upcoming events for students or remove outdated activities.
                    </p>
                </div>

                {statusMsg.text && (
                    <div
                        className={`rounded-xl animate-pulse px-3.5 py-2.5 text-xs sm:text-sm font-semibold ${
                            statusMsg.type === 'success'
                                ? 'bg-green-100 text-green-900 border border-green-300'
                                : 'bg-red-100 text-red-900 border border-red-300' 
                        }`}>
                            {statusMsg.text}
                        </div>
                )}

                <form className='space-y-4' onSubmit={handlePostActivity}>
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4'>
                        <div className='min-w-0'>
                            <label className='block text-xs font-bold text-gray-700 mb-1'>
                                Activity Title *
                            </label>
                            <input className='w-full min-w-0 rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none' 
                            type='text' required value={title} onChange={(e) => setTitle(e.target.value)}>

                            </input>
                        </div>

                        <div className='min-w-0'>
                            <label className='block text-xs font-bold text-gray-700 mb-1'>
                                Category *
                            </label>
                            <select className='w-full appearance-none min-w-0 rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none' 
                            type='text' required value={category} onChange={(e) => setCategory(e.target.value)}>
                                <option value="General">General</option>
                                <option value="Meeting">Meeting</option>
                                <option value="Academic">Academic</option>
                                <option value="Workshop">Workshop</option>
                                <option value="Outreach">Outreach</option>
                            </select>
                        </div>

                        <div className='min-w-0'>
                            <label className='block text-xs font-bold text-gray-700 mb-1'>
                                Event Date *
                            </label>
                            <input className='w-full appearance-none min-w-0 rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none' 
                            type='date' required value={eventDate} onChange={(e) => setEventDate(e.target.value)}>

                            </input>
                        </div>

                        <div className='min-w-0'>
                            <label className='block text-xs font-bold text-gray-700 mb-1'>
                                Time (Optional)
                            </label>
                            <input className='w-full appearance-none min-w-0 rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none' 
                            type='time' value={eventTime} onChange={(e) => setEventTime(e.target.value)}>

                            </input>
                        </div>
                    </div>

                        <div className='min-w-0'>
                            <label className='block text-xs font-bold text-gray-700 mb-1'>
                                Venue / Location (Optional)
                            </label>
                            <input className='w-full min-w-0 rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none' 
                            type='text' value={location} onChange={(e) => setLocation(e.target.value)} placeholder='e.g. MPF'>

                            </input>
                        </div>

                        <div className='min-w-0'>
                            <label className='block text-xs font-bold text-gray-700 mb-1'>
                                Description *
                            </label>
                            <textarea className='w-full min-w-0 rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none' 
                            type='text' required value={description} onChange={(e) => setDescription(e.target.value)} placeholder='Write key details about the activity...'>

                            </textarea>
                        </div>

                        <button
                        type='submit' disabled={submitting}
                        className='inline-flex items-center justify-center gap-2 w-full sm:w-auto rounded-xl bg-blue-700 hover:bg-blue-900 text-white text-sm font-bold px-5 py-2.5 shadow-sm disabled:opacity-60'>
                            <PlusCircleIcon className='h-5 w-5 shrink-0'></PlusCircleIcon>
                            <span>{submitting ? 'Posting Activity...' : 'Post Activity'}</span>
                        </button>
                </form>
                
                <div className='pt-4 border-t border-gray-200 space-y-3'>
                    <h3 className='text-sm sm:text-base font-extrabold text-gray-800'>
                        Posted Activities ({activities.length})
                    </h3>

                    {loadingList ? (
                        <p className='text-xs sm:text-sm text-gray-500'>Loading activities...</p>
                    ) : activities.length === 0 ? (
                        <p className='text-xs sm:text-sm text-gray-500'>
                            No activity posted yet.
                        </p>
                    ) : (
                        <div className='space-y-2'>
                            {activities.map((item) => (
                                <div key={item.id}
                                className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4'>
                                    <div className='min-w-0 space-y-1'>
                                        <div className='flex flex-wrap items-center gap-2'>
                                            <span className='rounded-full bg-blue-100 text-blue-900 text-[11px] font-bold px-2 py-0.5'>
                                                {item.category || 'General'}
                                            </span>

                                            <h4 className='text-sm font-bold text-gray-900 truncate'>
                                                {item.title}
                                            </h4>
                                        </div>

                                        <p className='text-sm text-gray-600 line-clamp-2'>
                                            {item.description}
                                        </p>

                                        <div className='flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-gray-600 pt-0.5'>
                                            <span className='inline-flex items-center gap-1'>
                                                <CalendarDaysIcon className='h-3.5 w-3.5 text-blue-700'></CalendarDaysIcon>
                                                {item.event_date}
                                            </span>

                                        {item.event_time && (
                                            <span className='inline-flex items-center gap-1'>
                                                <ClockIcon className='h-3.5 w-3.5 text-blue-700'></ClockIcon>
                                                {item.event_time}
                                            </span>
                                        )}

                                        {item.location && (
                                            <span className='inline-flex items-center gap-1'>
                                                <MapPinIcon className='h-3.5 w-3.5 text-blue-700'></MapPinIcon>
                                                {item.location}
                                            </span>
                                        )}
                                        </div>
                                    </div>
                                    
                                    <button
                                    type='button' onClick={() => handleDeleteActivity(item.id)} disabled={deletingId === item.id}
                                    className='inline-flex items-center justify-center gap-2 w-full sm:w-auto rounded-lg bg-red-700 hover:bg-red-900 shrink-0 text-white text-xs font-bold px-5 py-2.5 transition shadow-sm disabled:opacity-60'>
                                        <TrashIcon className='h-5 w-5 shrink-0'></TrashIcon>
                                        <span>{deletingId === item.id ? 'Deleting...' : 'Delete'}</span>
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </RotatingBackground>
    );
}