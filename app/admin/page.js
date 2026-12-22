'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { FolderIcon, DocumentPlusIcon,DocumentArrowUpIcon, CalendarDaysIcon, XMarkIcon, CodeBracketIcon, ChatBubbleLeftRightIcon, TrashIcon, UserIcon, TagIcon, DocumentTextIcon, MegaphoneIcon } from '@heroicons/react/24/solid';
import YesOrNo from '../componets/YesOrNo';
import Alert from '../componets/alert';
import SuccessAlert from '../componets/SuccesAlert';
import ErrorAlert from '../componets/errorAlert';
import RotatingBackground from '../componets/RotatingBackground';
import AdminMenu from '../componets/AdminMenu';

export default function AdminDashboard() {

    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [title, setTitle] = useState('');
    const [subject, setSubject] = useState('');
    const [year, setYear] = useState('');
    const [category, setCategory] = useState('Question Paper');
    const [file, setFile] = useState(null);
    const [papers, setPapers] = useState([]);
    const [errorMsg, setErrorMsg] = useState('');
    const [message, setMessage] = useState('');
    const [bMsg, setBMsg] = useState('');
    const [paperList, setPaperList] = useState([]);
    const [commentsList, setCommentsLists] = useState([]);
    const [loadingComments, setLoadingComments] = useState(false);
    const [activeTab, setActiveTab] = useState('');
    const [comment, setComment] = useState([]);
    const [commentToDelete, setCommentToDelete] = useState(null);
    const [signOutConfirm, setSignOutConfirm] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [AlertMessage, setAlertMessage] = useState(false);
    const [deleteAlert, setDeleteAlert] = useState(false);
    const [paperToDelete, setPaperToDelete] = useState(null);
    const [commentDeleteAlert, setCommentDeleteAlert] = useState(false);
    const [signOutAlert, setSignOutAlert] = useState(false);
    const [uploadSuccessAlert, setUploadSuccessAlert] = useState(false);
    const [loadingPaper, setLoadingPapers] = useState(false);
    const [failureAlert, setFailureAlert] = useState(false);
    const [showBrodacastMenu, setShowBroadCastMenu] = useState(false);
    const [showUploadMenu, setShowUploadMenu] = useState(false);   
    const [broadcastTitle, setBradcastTitle] = useState('');
    const [broadcastMessage, setBroadcastMessage] = useState('');
    const [broadcastLink, setBroadcastLink] = useState('notification');
    const [sendingBroadcast, setSendingBroadcast] = useState(false);
    const [broadCastSent, setBroadcastSent] = useState(false);
    const [backgrounds, setBackgrounds] = useState([]);
    const [uploadingBg, setUploadingBg] = useState(false);

    const router = useRouter();

    async function fetchBackgrounds() {
        const { data, error } = await supabase
            .from('site_backgrounds')
            .select('*')
            .order('created_at', { ascending: false });

        if (!error && data) {
            setBackgrounds(data);
        }
    }

    async function handleMultipleBackgroundUpload(e) {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        setUploadingBg(true);
        setErrorMsg('');

        try {
            for (const file of files) {
                if (file.size > 2 * 1024 * 1024) {
                    setErrorMsg(`Skipped "${file.name}" because it exceeds 2MB.`);
                    continue;
                }
            


            const ext = file.name.split('.').pop();
            const storagePath = `bg-${Date.now()}-${Math.random().toString(36).slice(2,7)}.${ext}`;

            const { error: uploadError } = await supabase.storage
                .from('backgrounds')
                .upload(storagePath, file);

            if (uploadError) throw uploadError;

            const { data: {publicUrl} } = supabase.storage
                .from('backgrounds')
                .getPublicUrl(storagePath);

            const { error: insertError } = await supabase
                .from('site_backgrounds')
                .insert({
                    image_url: publicUrl,
                    storage_path: storagePath,
                    is_active: true,
                });

            if (insertError) throw insertError;
        }

        await fetchBackgrounds();
    }   catch (err) {
        console.error(err);
        setErrorMsg(err.message || 'Failed to upload backgrounds.');
    } finally {
        setUploadingBg(false);
        e.target.value = "";
    }
}
    

    async function handleToggleBackground(id, currentState) {
        const { error } = await supabase
            .from('site_backgrounds')
            .update({ is_active: !currentState })
            .eq('id', id);

        if (error) {
            setErrorMsg(error.message || 'Failed to toggle background.');
            return;
        } 

        setBackgrounds((prev) =>
            prev.map((bg) => (bg.id === id ? { ...bg, is_active: !currentState } : bg))
        );
    }

    async function handleDeleteBackground(bg) {
        if (!confirm('Are you sure you want to delete this background? This action cannot be undone.')) return;

        const { error: storageError } = await supabase.storage
            .from('backgrounds')
            .remove([bg.storage_path]);

            if (storageError) {
                setErrorMsg('Failed to remove image file: ' + storageError.message);
                return;
            }

            const { error: dbError } = await supabase
                .from('site_backgrounds')
                .delete()
                .eq("id", bg.id);

            if (dbError) {
                setErrorMsg('Failed to delete record: ' + dbError.message);
                return;
            }

            setBackgrounds((prev) => prev.filter((item) => item.id !== bg.id));

}
        const fetchComments = async () => {
            setLoadingComments(true);
            try{
                const { data, error } = await supabase
                .from('comments')
                .select('*')
                .order('created_at', { ascending: false });

                if (error) {
                    console.error("Feedback fetch error: ", error.message);
                    setCommentsLists([]);
                    return;
                }

                setCommentsLists(data || []);
            } catch (err) {
                console.error("Unexpected error:", err);
            } finally {
                setLoadingComments(false);
            }

        };

        useEffect(() => {
        if (activeTab === 'feedback') {
            fetchComments();
        }
    }, [activeTab]);

    useEffect(() => {
        const fetchComments = async () => {
            const { data } = await supabase
            .from('comments')
            .select('*')
            .order('created_at', { ascending: false });
            if (data) setCommentsLists(data);
        };

        fetchComments();
    }, []);


    useEffect(() => {
        if (activeTab === 'feedback') {
            fetchComments;
        }
    }, [activeTab]);


    useEffect(() => {
        const checkAdminSession = async () => {
            try{
                const sessionRes = await supabase.auth.getSession();
                const currentSession = sessionRes.data?.session;
 
                if (sessionRes.error || !currentSession) {
                    setFailureAlert(true);
                    return;
                }
                const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', currentSession.user.id)
                .single();

                if (profileError || profile?.role !== 'admin') {
                    setAlertMessage(true);
                    await supabase.auth.signOut();
                    return;
                }

            setLoading(false);
            } catch (err) {
                setFailureAlert(true);
            } finally {
                setLoading(false);
            }
        };

        checkAdminSession();
    }, [router]);

         const fetchPapers = async () => {
            setLoadingPapers(true);
            const { data, error } = await supabase
            .from('papers')
            .select('*')
            .order('created_at', { ascending: false });
            if (!error && data) {
                setPapers(data);
            }
            setLoadingPapers(false);
        };

    useEffect(() => {
        if (activeTab === 'papers') {
            fetchPapers();
        }
    }, [activeTab]);

    useEffect(() => {
        const fetchBackgrounds = async () => {
            setLoadingComments(true);
            const { data } = await supabase
            .from('site_backgrounds')
            .select('*')
            .order('created_at', { ascending: false});
            if (data) setBackgrounds(data);
        };

        fetchBackgrounds();
    }, []);


    useEffect(() => {
        const fetchPapers = async () => {
            const { data } = await supabase
            .from('papers')
            .select('*')
            .order('created_at', { ascending: false });
            if (data) setPaperList(data);
        };

        fetchPapers();
    }, []);


    useEffect(() => {
        if (activeTab === 'papers') {
            fetchPapers();
        }
    }, [activeTab]);

    const handleUpload = async (e) => {
        if(e && typeof e.preventDefault === 'function'){
            e.preventDefault();
        }

        if (!file) {
            setErrorMsg('Please Select A PDF File.');
            return;
        }

        setUploading(true);
        setMessage('');
        setErrorMsg('');

        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
            const filePath = `past_papers/${fileName}`;

            const storageRes = await supabase.storage
            .from('papers')
            .upload(filePath, file, {
                cacheControl: '3600',
                upsert: false,
            });

            if (storageRes.error) {
                throw new Error(`Storage Upload Failed: ${storageRes.error.message}`);
            }

            const urlRes = supabase.storage
            .from('papers')
            .getPublicUrl(filePath);

            const publicUrl = urlRes.data.publicUrl;

            const dbRes = await supabase.from('papers').insert([
                {
                    title,
                    subject,
                    category,
                    year,
                    file_url: publicUrl,
                },
            ]);

            if (dbRes.error) {
                throw new Error(`Database Eror: ${dbRes.error.message}`);
            }

            setUploadSuccessAlert(true);
            setTitle('');
            setSubject('');
            setFile(null);
            e.target.reset();
        } catch (err) {
            console.error('Upload Error:', err);
            setErrorMsg(err.message || 'Failed To Upload Document.');
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteComment = async (commentId) => {

        try {
            const { error } = await supabase
            .from('comments')
            .delete()
            .eq('id', commentId);

            if (error) throw error;
            setCommentDeleteAlert(true);

            setCommentsLists((prevComments) => prevComments.filter((item) => item.id !== commentId));
        } catch (err) {
            console.error('Error deleting comment:', err);
            alert('Failed To Delete Comment. Please Try Again.');
        }
    };

    const handleDelete = async (paperId, filePath) => {
        try{
            if (filePath) {
                const parts = filePath.split('/papers/');
                const storagePath = parts[1] ? parts[1] : filePath.replace(/^\/+/, '');

                const { error: storageError } = await supabase.storage
                .from('papers')
                .remove([storagePath]);

                if (storageError) {
                    console.warn('Storage file deletion warning:', storageError.message);
                }
            }

            const { error } = await supabase
            .from('papers')
            .delete()
            .eq('id', paperId);

            if (error) throw error;

            setDeleteAlert(true);

            if (typeof fetchPapers === 'function') {
                fetchPapers();
            }
        } catch (err) {
            console.error('Error deleting paper:', err?.message || JSON.stringify(err));
            alert(`Failed to delte paper: ${err?.message || 'Unknown database error'}`);
        }
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        setSignOutAlert(true);
    };

    const handleSendBrodcast = async (e) => {
        e.preventDefault();

        if (!broadcastTitle.trim() || !broadcastMessage.trim()) {
            setBMsg('Please enter both a title and a message for the notification.');
            return;
        }

        setSendingBroadcast(true);
        setErrorMsg('');

        const { error } = await supabase.from('notifications').insert({
            user_id: null,
            title: broadcastTitle.trim(),
            message: broadcastMessage.trim(),
            type: 'broadcast',
            link: broadcastLink.trim() || '',
        });

        setSendingBroadcast(false);

        if (error) {
            console.error('Broadcast error:', error);
            setErrorMsg(error.message || 'Failed to send broadcast.');
            return;
        }

        setBradcastTitle('');
        setBroadcastMessage('');
        setBroadcastLink('');
        setShowBroadCastMenu(false);
        setBroadcastSent(true);
    };

    if (loading) {
        return(
            <div className="p-10 flex flex-col items-center justify-center gap-4 bg-white/80 backdrop-blur-sm">
                <div className="h-12 w-12 animate-spin rounded-full border-6 border-gray-200 border-t-gray-600"
                role="status"
                aria-label="Loading"></div>
                <p className="text-base font-semibold text-gray-800">
                    Verifying Admin Permissions...
                </p>
            </div>
        );
    }

    return (
        <header>
            <RotatingBackground>
                <div className="w-full rounded-md bg-red-200/40 min-w-0 p-6 sm:p-6">

                        <div className='min-w-0 flex-1 text-center'>
                            <h1 className="sm:text-3xl text-base leading-tight font-extrabold text-blue-900">ADMIN DASHBOARD</h1>
                            <p className="sm:text-sm text-[11px] leading-snug text-gray-600">THE VOICE MOVEMENT - Material Management</p>
                        </div>

                    <div className="flex justify-between items-center gap-2 sm:gap-4 mb-4 sm:mb-4 pb-2 sm:pt-2 pt-2 border-b border-gray-50">

                        <AdminMenu
                        fileCount={paperList.length}
                        feedbackCount={commentsList.length}
                        onUploadFile={() => {
                            setShowUploadMenu(true);
                            setActiveTab('materials');
                        }}
                        onManageFiles={() => setActiveTab('papers')}
                        onManageFeedbacks={() => setActiveTab('feedback')}
                        onOpenBroadcastModal={() => setShowBroadCastMenu(true)}
                        ></AdminMenu>

                        <button onClick={() => setSignOutConfirm(true)}
                            className="bg-red-500 hover:bg-red-700 text-white text-xs font-bold px-2.5 py-1.5 sm:px-4 sm:py-2 shrink-0 whitespace-nowrap rounded-md transition">
                            Sign Out
                        </button>
                    </div>

                {activeTab === 'materials' && (
                    <div className="bg-red-100 p-4 sm:p-8 min-w-0 rounded-xl drop-shadow-2xl shadow-md border border-gray-100">
                        <div className='flex relative items-center justify-between mb-6'>
                            <div className='w-9 shrink-0' aria-hidden="true"></div>
                            <h2 className="flex justify-center text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">
                                <DocumentPlusIcon className="w-6 h-6 sm:w-7 sm:h-7 animate-ping inline-block mr-2 sm:mr-4 shrink-0" style={{animationDuration: '2s'}}></DocumentPlusIcon>
                                Upload A New File
                            </h2>

                            <button type="button" onClick={() => setActiveTab(null)} aria-label="Close Student Feedbacks"
                                className="text-gray-500 hover:text-gray-700 focus:outline-none">
                                <XMarkIcon className="sm:w-6 sm:h-6 w-5 h-5"></XMarkIcon>
                            </button>
                        </div>

                        <span className="animate-pulse">
                            {message && <div className="bg-green-100 text-green-700 p-3 rounded-md text-xs sm:text-sm mb-4 font-medium">{message}</div>}
                            {errorMsg && <div className="bg-red-200 text-red-700 p-3 rounded-md text-xs sm:text-sm mb-4 font-medium">{errorMsg}</div>}
                        </span>

                        <form onSubmit={handleUpload} className="sm:space-y-5 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                                <div className='min-w-0'>
                                    <label className="flex text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                        <CodeBracketIcon className="sm:w-5 sm:h-5 w-4 h-4"></CodeBracketIcon>
                                        <span className="ml-1">Course Code</span>
                                    </label>
                                    <input type="text" required placeholder="e.g BS210" value={title} onChange={(e) => setTitle(e.target.value)}
                                    className="w-full focus:bg-white p-2.5 border text-xs sm:text-sm shadow-inner/45 inset-shadow-red-900/30 border-red-200 rounded-md outline-none ring-1 ring-red-100 text-gray-900 bg-red-100">
                                        
                                    </input>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                                <div className='min-w-0'>
                                    <label className="flex text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                        <DocumentTextIcon className="sm:w-5 sm:h-5 w-4 h-4"></DocumentTextIcon>
                                        <span className='ml-1'>Material Name</span>
                                    </label>
                                    <input type="text" required placeholder="e.g. Maths Test 1" value={subject} onChange={(e) => setSubject(e.target.value)}
                                    className="w-full focus:bg-white p-2.5 border text-xs sm:text-sm shadow-inner/45 inset-shadow-red-900/30 border-red-200 rounded-md outline-none ring-1 ring-red-100 text-gray-900 bg-red-100">

                                    </input>
                                </div>
                            </div>

                                <div className='min-w-0'>
                                    <label className="flex text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                        <TagIcon className="sm:w-5 sm:h-5 w-4 h-4"></TagIcon>
                                        <span className="ml-1">Material Type</span>
                                    </label>
                                    <select value={category} onChange={(e) => setCategory(e.target.value)}
                                    className="w-full focus:bg-white p-2.5 border text-xs sm:text-sm shadow-inner/45 inset-shadow-red-900/30 border-red-200 rounded-md outline-none ring-1 appearance-none ring-red-100 text-gray-900 bg-red-100">
                                        <option value="Question Paper">Question Paper</option>
                                        <option value="Marking Scheme">Marking Scheme / Answers</option>
                                        <option value="Study Material">Study Material</option>
                                    </select>
                                </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                                <div className='min-w-0'>
                                    <label className="flex text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                        <CalendarDaysIcon className="sm:w-5 sm:h-5 w-4 h-4"></CalendarDaysIcon>
                                        <span className="ml-1">Year</span>
                                    </label>
                                    <input type="number" required placeholder="e.g. 2026" value={year} minLength={4} maxLength={4} onChange={(e) => setYear(e.target.value)}
                                    className="w-full focus:bg-white p-2.5 border text-xs sm:text-sm shadow-inner/45 inset-shadow-red-900/30 border-red-200 rounded-md outline-none ring-1 ring-red-100 text-gray-900 bg-red-100">

                                    </input>
                                </div>
                            </div>

                            <div className='min-w-0'>
                                <label className="flex items-center text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                    <FolderIcon className="sm:w-5 sm:h-5 w-4 h-4"></FolderIcon>
                                    <span className="ml-1">Choose a PDF File Only</span>
                                </label>
                                <input type="file" accept="application/pdf" required onChange={(e) => setFile(e.target.files[0])}
                                className="w-full max-w-full min-w-0 sm:p-2 p-1.5 border drop-shadow-xl shadow-sm border-gray-300 rounded-md bg-red-50 text-gray-900 file:mr-2 sm:file:mr-4 file:py-1.5 sm:file:py-2 file:px-2 sm:file:px-4 file:rounded-md file:border-0 file:text-xs sm:file:text-sm font-semibold file:bg-blue-900 file:text-white hover:file:bg-blue-800">

                                </input>
                            </div>

                            <div className="grid place-items-center min-w-0 w-full">
                                <button type="submit" disabled={uploading} className="w-full sm:w-auto max-w-full cursor-pointer place-items-center hover:w-full bg-blue-900 hover:bg-blue-800 text-white font-bold px-5 py-2.5 sm:py-2.5 text-xs sm:text-sm rounded-md transition disabled:opacity-50 flex relative items-center justify-center">
                                    {uploading ? <span className='flex place-items-center'>
                                        Uploading File 
                                    <svg className="animate-spin h-6 w-6 ml-1 text-gray-50"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24">

                                        <circle className="opacity-25 justify-center"
                                        cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                                            
                                        </path>
                                    </svg> </span> : <span className='flex text-xs sm:text-sm'><DocumentArrowUpIcon className='sm:w-5 sm:h-5 w-4 h-4 mr-1'></DocumentArrowUpIcon>Upload Material</span> }
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {activeTab === 'papers' && (
                    <div className="sm:mt-10 mt-6 bg-red-100 p-4 sm:p-8 w-full max-w-full min-w-0 rounded-xl drop-shadow-2xl shadow-md border-none">
                        <div className='flex relative items-center justify-between mb-6'>
                            <div className='w-9 shrink-0' aria-hidden="true"></div>
                                <h2 className="text-lg sm:text-xl justify-center flex font-bold text-gray-800 mb-4">
                                    <TrashIcon className="sm:w-6 sm:h-6 w-5 h-5 sm:mr-2 mr-1.5 animate-ping" style={{animationDuration: '2s'}}></TrashIcon>
                                    Delete Uploaded Documents
                                </h2>

                            <button type="button" onClick={() => setActiveTab(null)} aria-label="Close Student Feedbacks"
                                className="text-gray-500 hover:text-gray-700 focus:outline-none">
                                <XMarkIcon className="sm:w-6 sm:h-6 w-5 h-5"></XMarkIcon>
                            </button>
                        </div>

                        {loadingPaper ? (
                            <div className="text-xs sm:text-sm py-4 text-gray-500 flex justify-center items-center">Loading Documents
                                <span className="ml-2 inline-flex items-center justify-center">
                                    <svg className="animate-spin h-5 w-5 text-gray-50"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24">

                                        <circle className="opacity-25 justify-center"
                                        cx="12" cy="12" r="10" stroke="black" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="black"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                                            
                                        </path>
                                    </svg> 
                                </span>
                            </div>
                        ) : paperList.length === 0 ? (
                            <p className="sm:text-sm text-xs py-4 text-gray-500">No Documents Uploaded Yet.</p>
                        ) : (
                            <div className="space-y-3 min-w-0">
                                {paperList.map((paper) => (
                                    <div key={paper.id}
                                    className="flex items-center drop-shadow-2xl shadow-sm justify-between bg-red-100 gap-2 sm:gap-4 min-w-0 p-2 sm:p-4 border-none rounded-lg hover:bg-red-50">
                                        <div className="w-full min-w-0 flex-1">
                                            <h3 className="font-semibold text-xs sm:text-base wrap-break-word text-gray-900">{paper.title}</h3>
                                            <p className="sm:text-xs wrap-break-word text-[11px] text-gray-500">
                                                {paper.subject} . {paper.year}
                                            </p>
                                        </div>

                                        <button type="button" 
                                        onClick={() => {
                                            setPaperToDelete(paper);
                                            setConfirmDelete(true);
                                        }}
                                        className="bg-red-200 hover:bg-red-300 text-red-700 text-xs items-center shrink-0 whitespace-nowrap flex font-bold px-3 py-1.5 rounded transition">
                                            <TrashIcon className="sm:w-4 sm:h-4 h-3.5 w-3.5 inline-block mr-1"></TrashIcon>
                                            Delete
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}


                {activeTab === 'feedback' && (
                    <div className="sm:mt-10 mt-6 w-full max-w-full min-w-0 bg-red-100 p-4 sm:p-8 rounded-xl drop-shadow-2xl shadow-md border-none">
                        <div className='flex relative items-center justify-between mb-6'>
                            <div className='w-9 shrink-0' aria-hidden="true"></div>
                            <h2 className="sm:text-xl text-lg flex items-center justify-center font-bold text-gray-800 mb-4">
                                <ChatBubbleLeftRightIcon className="sm:w-6 sm:h-6 w-5 h-5 animate-pulse inline-block mr-2"></ChatBubbleLeftRightIcon>
                                Student Feedbacks
                            </h2>

                            <button type="button" onClick={() => setActiveTab(null)} aria-label="Close Student Feedbacks"
                                className="text-gray-500 hover:text-gray-700 focus:outline-none">
                                <XMarkIcon className="sm:w-6 sm:h-6 w-5 h-5"></XMarkIcon>
                            </button>
                        </div>

                        {loadingComments ? (
                            <div className="text-xs sm:text-base text-gray-500 flex justify-center items-center py-4">Loading Comments
                                <span className="ml-2 inline-flex items-center justify-center">
                                    <svg className="animate-spin h-5 w-5 text-gray-50"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24">

                                        <circle className="opacity-25 justify-center"
                                        cx="12" cy="12" r="10" stroke="black" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="black"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                                            
                                        </path>
                                    </svg> 
                                </span>
                            </div>
                        ) : commentsList.length === 0 ? (
                            <p className="sm:text-sm text-xs text-gray-500">No Comments Available.</p>
                        ) : (
                            <div className="space-y-3 bg-red-50 p-3 sm:p-4 min-w-0 drop-shadow-2xl shadow-sm border-none rounded-md">
                                {commentsList.map((comment) => (
                                    <div key={comment.id}
                                    className="flex flex-col sm:flex-row items-start sm:items-center gap-2 justify-between p-3 sm:p-4 border border-gray-200 rounded-lg min-w-0 hover:bg-white">
                                        <div className="w-full min-w-0 flex-1 flex flex-col">
                                            <h3 className="font-semibold text-sm sm:text-base wrap-break-word text-gray-900">{comment.name}</h3>
                                            <p className="text-xs mb-1 break-all sm:wrap-break-word text-gray-500"><strong>
                                                <UserIcon className="w-4 h-4 shrink-0 inline-block mr-1 mb-1.5"></UserIcon>
                                                From: 
                                                </strong> {comment.user_email}</p>
                                            <p className="flex-col sm:text-sm text-xs border-2 border-blue-100 rounded-lg shadow-md p-3 bg-gray-50 wrap-break-word overflow-x-auto whitespace-pre-wrap mr-2 text-blue-700 mt-1">"{comment.content}"</p>
                                            <p className="text-xs mt-2 text-gray-500"><strong>
                                                <CalendarDaysIcon className="w-4 h-4 inline-block mr-1 mb-1.5"></CalendarDaysIcon>
                                                Posted: 
                                                </strong> {new Date(comment.created_at).toLocaleString()}</p>
                                        </div>

                                        <div className="flex justify-end w-full sm:w-auto sm:pt-0 shrink-0 pt-1">
                                            <button type="button" onClick={() => setCommentToDelete(comment.id)}
                                            className="bg-red-100 hover:bg-red-200 text-red-700 text-xs items-center whitespace-nowrap flex font-bold px-3 py-1.5 rounded transition">
                                                <TrashIcon className="w-4 h-4 inline-block mr-1"></TrashIcon>
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {commentToDelete && (
                    <YesOrNo
                        title="Delete Comment"
                        question={<span>
                            Are you sure you want to delete this comment?
                            NB: THIS ACTION CAN'T BE UNDONE.
                        </span>}
                        onYes={() => {
                            handleDeleteComment(commentToDelete);
                            setCommentToDelete(null);
                        }}
                        onNo={() => setCommentToDelete(null)}
                    />
                )}
                {signOutConfirm && (
                    <YesOrNo
                        title="You're about to sign out."
                        question="Are you sure with the decision?"
                        onYes={handleSignOut}
                        onNo={() => setSignOutConfirm(false)}
                    />
                )}

                {confirmDelete && (
                    <YesOrNo
                        title="Delete Paper."
                        question={<span>Are you sure you want to delete this paper?    
                        NB: THIS ACTION CAN'T BE UNDONE.</span> }
                        onYes={() => {
                            if (paperToDelete) {
                                handleDelete(paperToDelete.id, paperToDelete.file_url);
                                setPaperToDelete(null);
                            }
                            setConfirmDelete(false);
                        }}
                        onNo={() => {
                            setPaperToDelete(null);
                            setConfirmDelete(false)
                        }}
                    />
                )}

                {AlertMessage && (
                    <Alert
                        title="Oops! Access Denied."
                        message="You Do Not Have Administrator Permissions."
                        onOk={() => {
                            setAlertMessage(false);
                            router.push('/admin-login');
                        }}
                    />
                )}

                {deleteAlert && (
                    <SuccessAlert
                    title="SUCCESS!"
                        message={<span>Your file has been deleted Successfully!</span>}
                        onOk={() => {
                            setDeleteAlert(false);
                            fetchPapers();
                        }}
                    />
                )}

                {commentDeleteAlert && (
                    <SuccessAlert
                        title="SUCCESS!"
                        message={<span>Comment deleted successfully!</span>}
                        onOk={() => {
                            fetchComments();
                            setCommentDeleteAlert(false);
                        }}
                    />
                )}

                {signOutAlert && (
                    <SuccessAlert
                        title="SUCCESS!"
                        message={<span>You Have Been Signed Out Successfully!</span>}
                        onOk={() => {
                            setSignOutAlert(false);
                            router.push('/admin-login');
                        }}
                    />
                )}

                {uploadSuccessAlert && (
                    <SuccessAlert
                        title="SUCCESS!"
                        message={<span>Material Published Successfully!</span>}
                        onOk={() => {
                            setUploadSuccessAlert(false);
                            fetchPapers();
                        }}
                    />
                )}

                {broadCastSent && (
                    <SuccessAlert
                        title="SENT!"
                        message={<span>Your Notification Has Been Sent Successfully.</span>}
                        onOk={() => {
                            setBroadcastSent(false);
                        }}
                    />
                )}


                {failureAlert && (
                    <ErrorAlert
                        title="Oops!"
                        message={<span>Loading session failed.</span>}
                        onOk={() => {
                            setFailureAlert(false);
                            router.push('/admin-login');
                        }}
                        ></ErrorAlert>
                )}

                {showBrodacastMenu && (
                    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4'>
                        <div className='w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-slate-800 shadow-xl p-6'>
                            <div className='flex items-center justify-between mb-4'>
                                <h2 className='text-sm sm:text-lg font-bold text-slate-800 dark:text-white'>
                                    <MegaphoneIcon className='w-5 h-5 inline-block mr-1'></MegaphoneIcon>
                                    Send A Notification To All Students
                                </h2>

                                <button type="button" onClick={() => setShowBroadCastMenu(false)}
                                className='text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 sm:text-lg text-sm font-bold cursor-pointer'>
                                    X
                                </button>
                            </div>

                            <form onSubmit={handleSendBrodcast} className='space-y-4'>

                                <span className="animate-pulse">
                                    {bMsg && <div className="bg-red-200 text-red-700 p-3 rounded-md text-xs sm:text-sm mb-4 font-medium">{bMsg}</div>}
                                </span>

                                <div>
                                    <label className='block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1'>
                                        Title
                                    </label>
                                    <input type='text' value={broadcastTitle} onChange={(e) => setBradcastTitle(e.target.value)} placeholder='e.g. New CS 130 Tutorial Sheet 1 Uploaded.'
                                    className='w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-zinc-800 sm:text-sm text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900'>

                                    </input>
                                </div>

                                <div>
                                    <label className='block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1'>
                                        Message
                                    </label>
                                    <input type='text' value={broadcastMessage} onChange={(e) => setBroadcastMessage(e.target.value)} placeholder='What are you notifying your users?'
                                    className='w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-zinc-800 sm:text-sm text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900'>

                                    </input>
                                </div>

                                <div>
                                    <label className='block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1'>
                                        Link (Optional)
                                    </label>
                                    <input type='text' value={broadcastLink} onChange={(e) => setBroadcastLink(e.target.value)} placeholder='Attach a link that has more details, or leave blank for default.'
                                    className='w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-zinc-800 sm:text-sm text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900'>

                                    </input>
                                </div>

                                <div className='flex items-center justify-end gap-2.5 pt-2'>
                                    <button type='submit' disabled={sendingBroadcast}
                                    className='w-full px-4 py-2 rounded-xl hover:bg-slate-500 hover:text-white dark:bg-slate-300 sm:text-sm text-xs text-slate-600 dark:text-white focus:outline-none  cursor-pointer'>
                                        {sendingBroadcast ? 'Sending...' : 'Send'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                <section className='rounded-xl border border-gray-200 bg-white/50 p-2 mt-2 shadow-xs sm:p-6'>
                    <div className='flex flex-wrap items-center justify-between gap-1 sm:gap-2'>
                        <div>
                            <h2 className='text-lg font-bold text-gray-900 text-center justify-center items-center'>Website Background Gallery</h2>
                            <p className='text-sm text-gray-500 text-center justify-center items-center'>Upload 1920 x 1080 px (16:9 aspect ratio) WebP/JPG images. Active images rotate in the background.</p>
                        </div>

                        <label className='inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800'>
                            {uploadingBg ? 'Uploading...' : '+ Upload Image'}
                            <input type='file' accept='image/webp,image/jpeg,image/jpg' className='hidden items-center justify-center ' onChange={handleMultipleBackgroundUpload} disabled={uploadingBg}
                             />
                        </label>
                    </div>

                    {backgrounds.length === 0 ? (
                        <p className='mt-4 text-sm text-gray-500 text-center'>No background images uploaded yet.</p>
                    ) : (
                        <div className='mt-4 grid grid-cols-2 gap-2 sm:grid-cols-2 lg:grid-cols-3'>
                            {backgrounds.map((bg) => (
                                    <div key={bg.id} className='overflow-hidden rounded-lg border border-gray-200 bg-gray-50 p-2'>
                                        <div className='relative aspect-video w-full bg-gray-200'>
                                            <img src={bg.image_url} alt="Website Background" className={`h-full w-full transition-opacity object-cover ${
                                                bg.is_active ? "opacity-100" : "opacity-45"
                                            }`}>
                                            </img>
                                        
                                        <span className={`absolute top-1 left-0.5 sm:top-2 sm:left-2 rounded-full px-1.5 sm:px-2.5 py-0.5 text-[8px] sm:text-xs text-center items-center justify-center font-bold ${
                                            bg.is_active
                                                ? "bg-emerald-500 text-white"
                                                : "bg-gray-500 text-white"
                                        }`}>
                                            {bg.is_active ? "Enabled" : "Disabled"}
                                        </span>
                                    </div>

                                    <div className='flex items-center justify-between gap-2 p-2 sm:p-3'>
                                        <button type='button' onClick={() => handleToggleBackground(bg.id, bg.is_active)} className={`text-[8px] sm:text-xs font-bold text-white bg-green-500 p-1 sm:p-1.5 rounded-md px-1.5 ${
                                            bg.is_active ? "bg-purple-600 hover:bg-red-800" : "bg-green-400 hover:bg-green-600"
                                        }`}>
                                            {bg.is_active ? "Disable" : "Enable"}
                                        </button>

                                        <button type='button' onClick={() => handleDeleteBackground(bg)} className='rounded-md bg-red-600 sm:px-3 px-2 sm:py-1.5 py-1 sm:text-xs text-[8px] font-semibold text-white hover:bg-red-700'>
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </RotatingBackground>
    </header>
    );
}