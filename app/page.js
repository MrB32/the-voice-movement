'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { DocumentCheckIcon, CalendarDateRangeIcon, DocumentTextIcon, TagIcon, ChatBubbleLeftRightIcon, PaperAirplaneIcon, ArrowDownTrayIcon, MagnifyingGlassIcon, FunnelIcon, UserIcon, CheckBadgeIcon } from '@heroicons/react/24/solid';
import YesOrNo from './componets/YesOrNo';
import SuccessAlert from './componets/SuccesAlert';
import ErrorAlert from './componets/errorAlert';
import RotatingBackground from './componets/RotatingBackground';

export default function Home() {
  const router = useRouter();
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([]);
  const [signOutConfirm, setSignOutConfirm] = useState(false);
  const [submittingComment, setSubmittingComment] = useState('');
  const [SubmitAlert, setSubmitAlert] = useState(false);
  const [signOutAlert, setSignOutAlert] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  const fetchComments = async () => {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setComments(data);
      }
    } catch (error) {
      console.error('Error fetching comments:', error.message || JSON.stringify(error));
    }
  };

  useEffect(() => {
    checkUserAndFetch();
  }, []);

    useEffect(() => {
      fetchComments();

      const channel = supabase
        .channel('public:comments-feed')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'comments' },
          () => {
            fetchComments();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }, []);

  const checkUserAndFetch = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push('/student-login');
      return;
    } 

    setUser(session.user);

    const { data, error } = await supabase
    .from('papers')
    .select('*')
    .order('created_at', { ascending: false });

    if (error) console.error('Error fetching papers:', error.message || JSON.stringify(error));
    else setPapers(data || []);
    setLoading(false);
  };

  useEffect(() => {

  const handleBeforeUnload = (e) => {
    if (submittingComment || !comment.trim()) return;
      e.preventDefault();
      e.returnValue = '';
  };

  window.addEventListener('beforeunload', handleBeforeUnload);
}, [comment, submittingComment]);

const handleSubmitComment = async (e) => {
  e.preventDefault();
  const trimmed = comment.trim();
  if (!trimmed || submittingComment) return;

  setSubmittingComment(true);
  setSubmitError('');

  try{
  const { data: { session } } = await supabase.auth.getSession();

  const { data, error } = await supabase.from('comments').insert({
    user_id: session?.user?.id,
    user_email: session?.user?.email,
    user_name: session?.user?.user_metadata?.username || session?.user?.user_metadata?.full_name || null,
    content: trimmed,
  })
  .select()
  .single();

  if (error) throw error;

    
    setComment('');
    if (data) {
      setComments((prev) => {
        const safePrev = Array.isArray(prev) ? prev : [];
        if (safePrev.some((row) => row.id === data.id)) return safePrev;
        return [data, ...safePrev];
      });
    }
    setSubmitAlert(true);
  } catch (err) {
    console.error('Error submitting comment:', err);
    setSubmitError(err?.message || String(err));
  } finally {
    setSubmittingComment(false);
  }
};

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSignOutAlert(true);
  };

  const displayName = 
  user?.user_metadata?.username ||
  user?.user_metadata?.full_name ||
  user?.email ||
  "Account";

  if (loading) return (
              <div className="p-10 flex flex-col items-center justify-center gap-4 bg-white/80 backdrop-blur-sm">
                <div className="h-12 w-12 animate-spin rounded-full border-6 border-gray-200 border-t-gray-600"
                role="status"
                aria-label="Loading"></div>
                <p className="text-base font-semibold text-gray-800">
                    Checking Authentication...
                </p>
            </div>
  );

  return (
    <RotatingBackground>
      <header className='sticky z-0 top-14.5 w-full left-0 right-0 mx-auto px-1 sm:px-3 rounded-lg bg-white/80 lg:px-8'>
        <div className="flex justify-between overflow-hidden drop-shadow-2xl min-w-0 flex-1 shadow-sm gap-1 sm:gap-4 items-center mb-2 bg-white/10 sm:p-4 p-2 rounded-xl">
          <p className="text-sm flex flex-1 items-center min-w-0 font-semibold text-black" >
            <UserIcon className="w-4 h4 shrink-0 sm:w-6 sm:h-6 inline-block mr-2"></UserIcon><span className="border border-orange-100 p-2 rounded-md truncate drop-shadow-2xl shadow-sm font-normal"><strong>{displayName}</strong></span><CheckBadgeIcon className="sm:w-5 sm:h-5 w-4 h-4 shrink-0 inline-block ml-1 text-blue-900"></CheckBadgeIcon>
          </p>
          <button
          onClick={()=> setSignOutConfirm(true)}
          className="bg-red-700 hover:bg-red-400 shrink-0 whitespace-nowrap text-white text-xs font-bold px-3 py-1.5 rounded-md transition">
            Sign Out
          </button>
        </div>
      </header>
      
      <div className="rounded-2xl bg-transparent p-3 sm:p-6 mx-auto flex w-full min-w-0 max-w-full flex-col space-y-4 sm:space-y-6">
        <div className="bg-gray-200/70 sm:p-4 p-2 rounded-xl shadow-sm border border-gray-100 mb-2 grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-700">
              <MagnifyingGlassIcon className="sm:w-5 sm:h-5 w-3 h-3 inline-block mr-1"></MagnifyingGlassIcon>
              Search Papers
            </label>
            <input
            type="text"
            placeholder="Search By Title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full p-2 border sm:text-sm text-xs border-gray-300 rounded-md focus:ring-2 text-black bg-white/50 focus:ring-blue-500 outline-none">

            </input>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-700">
              <FunnelIcon className="sm:w-5 sm:h-5 h-3 w-3 inline-block mr-1"></FunnelIcon>
              Filter By Type
            </label>
            <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full sm:text-sm text-xs p-2 border appearance-none border-gray-300 rounded-md focus:ring-2 text-black bg-white/50 focus:ring-blue-500 outline-none">
              <option value="">All Types</option>
              <option value="Question Paper">Question Paper</option>
              <option value="Marking Scheme">Marking Scheme / Answers</option>
              <option value="Study Material">Study Material</option>
            </select>
          </div>
        </div>

        {papers.length === 0 ? (
          <div className="text-center py-12 rounded-xl border border-dashed border-gray-300 text-gray-500 ml-4 mb-4 mr-4 lx-auto space-y-4">
            No Papers Found.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-3 mb-6">
            {papers
            .filter((paper) => {
              const matchesSearch =
              paper.title.toLowerCase().includes(search.toLowerCase()) ||
              paper.subject.toLowerCase().includes(search.toLowerCase());

              const matchesCategory = selectedCategory ? paper.category === selectedCategory : true;
              return matchesSearch && matchesCategory;
            })
            .map((paper) => (
              <div
              key={paper.id}
              className="bg-green-50/50 rounded-md p-4 sm:p-3 sm:text-sm text-xs shadow-sm hover:shadow-md transition flex-col justify-between">
                <DocumentCheckIcon className="sm:w-8 sm:h-8 w-4 h-4 text-blue-900 mb-2"></DocumentCheckIcon>
                <div>
                  <span className="inline-block bg-blue-100 text-blue-800 sm:text-xs text-[8px] font-bold sm:px-2.5 px-1 py-1 rounded-full mb-3">
                    <CalendarDateRangeIcon className="sm:w-4 sm:h-4 w-2 h-2 inline-block sm:mr-1 mr-0.5 sm:mb-1 mb-0.5"></CalendarDateRangeIcon>
                    {paper.year}
                  </span>
                  <h3 className="font-bold sm:text-lg text-xs text-gray-900 mb-1">{paper.title}</h3>
                  <p className="text-sm text-gray-600 mb-1 flex">
                    <span className="font-semibold text-[8px] sm:text-sm flex items-center">
                      <DocumentTextIcon className="sm:w-4 sm:h-4 w-2 h-2 sm:text-lg text-base font-bold wrap-break-word inline-block mr-0.5 sm:mr-1 mb-1 mt-1"></DocumentTextIcon>
                      Name:
                    </span> <span className="text-[8px] sm:text-sm ml-1 mt-0.5">{paper.subject}</span>
                  </p>
                  <p className="text-sm flex text-gray-600 mb-4">
                    <span className="font-semibold text-[8px] sm:text-sm flex items-center">
                      <TagIcon className="sm:w-4 sm:h-4 w-2 h-2 inline-block mr-0.5 sm:mr-1 mb-0.5"></TagIcon>
                      Type:
                    </span> <span className="ml-1 text-[8px] sm:text-sm">{paper.category}</span>
                  </p>
                </div>

              <a
              href={paper.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-blue-800 hover:bg-blue-900 text-white font-semibold text-center py-2 rounded-md transition sm:text-sm text-[8px] flex items-center justify-center gap-2">
                <ArrowDownTrayIcon className="sm:w-5 sm:h-5 w-3 h-3"></ArrowDownTrayIcon>
                Download / View PDF
              </a>
              </div>
            ))}
          </div>
        )}
        <section className='w-full max-w-2xl mx-auto mt-6 sm:mt-8 mb-6 sm:mb-8 bg-white/80 backdrop-blur-sm rounded-xl p-4 sm:p-6 shadow-sm border border-gray-100'>
           <div className='text-center mb-4'>
             <span className='text-center inline-flex justify-center items-center font-extrabold sm:text-xl text-sm text-purple-800'>Comments</span>
             <p className='text-center text-gray-600 sm:text-sm text-xs'>These are comments from other users. Share your thoughts below.</p>
           </div>

           <div className='space-y-2.5 max-h-80 overflow-y-auto pr-1'>
          {comments.length === 0 ? (
            <div className="text-center sm:text-sm text-xs py-12 rounded-xl border border-dashed border-gray-500 text-gray-500 ml-4 mb-4 mr-4 lx-auto space-y-4">
              No Comments Yet.
            </div>
          ) : (
            (Array.isArray(comments) ? comments : []).map((comment) => (
              <div key={comment.id} className="bg-gray-100/50 p-3 rounded-lg shadow-sm border border-gray-200 mb-2">
                <div className='flex items-center justify-between text-xs text-gray-500 mb-1'>
                  <span className='font-semibold text-green-500 shrink-0 whitespace-nowrap truncate'>{comment.user_name || comment.user_email || 'Student'}</span>
                  <span className='text-[10px] text-red-400 sm:text-xs shrink-0'>{new Date(comment.created_at).toLocaleString()}</span>
                </div>
                <p className='text-sm text-gray-800'>{comment.content}</p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSubmitComment} className="flex h-11 w-full items-center gap-2 rounded-full bg-white/95 border-2 border-gray-300 pl-4 pr-0.5 py-1.5 mt-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-500">
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Request anything, or share a review about us."
              className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 leading-none text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none sm:text-sm"
            />
          <button
          type="submit"
          disabled={!comment.trim() || submittingComment}
          className="flex h-9 w-11 rounded-full p-1 bg-blue-400  disabled:bg-gray-300/30 items-center justify-center active:scale-95 hover:bg-blue-700 disabled:text-gray-300 text-white font-semibold text-xs disabled:pointer-events-none sm:text-sm transition shadow-sm shrink-0">
            <PaperAirplaneIcon className='sm:w-6 sm:h-6 w-4 h-4'></PaperAirplaneIcon>
          </button>
        </form>
        </section>

        {signOutConfirm && (
          <YesOrNo
              title="You're about to sign out"
              question={'Are you sure with the decision, ' + displayName + '?'}
              onYes={() => {(
                handleLogout()
              );
            setSignOutConfirm(false);
          }}
              onNo={() => setSignOutConfirm(false)}
          />
        )}

        {signOutAlert && (
          <SuccessAlert
              message={<span>You have been signed out successfully.</span>}
              onOk={() => {
                router.push('/student-login');
                  setSignOutAlert(false);
              }}
          />
        )}

        {SubmitAlert && (
          <SuccessAlert
          title="Feedback submitted successfully"
              message={<span>Thank You For Your Feedback!</span>}
              onOk={() => {
                  setSubmitAlert(false);
              }}
          />
        )}

        {submitError && (
          <ErrorAlert
          title="Oops!"
          message={'Failed to submit feedback: ' + submitError}></ErrorAlert>
        )}
      </div>
    </RotatingBackground>
  );
}