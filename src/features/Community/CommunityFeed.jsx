import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { 
  useGetCommunityPostsQuery, 
  useGetGlobalPostsQuery,
  useGetMyPostsQuery,
  useCreateCommunityPostMutation,
  useVoteInPollMutation
} from '../../store/services/communityApi';
import Loading from '../../components/Loading';
import Button from '../../components/common/Button';
import Icon from '../../components/Icon/Icon';
import toastService from '../../utils/toastService';
import useDocumentUpload from '../../hooks/useDocumentUpload';

import { Tabs, TabsList, TabsTrigger, TabsContent } from '../BookingOverview/ui/tabs';

const CommunityFeed = ({ venueId, canPost, mode = 'venue' }) => {
  const user = useSelector((s) => s.auth?.user);
  const currentUserId = user?._id;
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [page, setPage] = useState(1);
  const [activeFeed, setActiveFeed] = useState(mode === 'global' ? 'global' : 'venue');

  const { uploadFile, isUploading } = useDocumentUpload();
  const imageInputRef = React.useRef(null);
  
  const venueQuery = useGetCommunityPostsQuery({ venueId, page }, { skip: activeFeed !== 'venue' });
  const globalQuery = useGetGlobalPostsQuery({ page }, { skip: activeFeed !== 'global' });
  const meQuery = useGetMyPostsQuery({ page }, { skip: activeFeed !== 'me' });

  const activeQuery = activeFeed === 'venue' ? venueQuery : activeFeed === 'global' ? globalQuery : meQuery;
  const { data, isLoading, isFetching } = activeQuery;

  const [createPost, { isLoading: isCreating }] = useCreateCommunityPostMutation();
  const [voteInPoll] = useVoteInPollMutation();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim() && !selectedImage) return;

    try {
      let imageUrls = [];
      if (selectedImage) {
        const uploadResponse = await uploadFile({
          file: selectedImage,
          successMessage: 'Image uploaded successfully!',
          errorMessage: 'Failed to upload post image',
        });
        if (uploadResponse?.fileUrl) {
          imageUrls.push(uploadResponse.fileUrl);
        }
      }

      const payload = {
        venueId: venueId || 'global',
        formData: {
          content: newPostContent,
          images: imageUrls,
          isGlobal: mode === 'global' || !venueId,
        },
      };

      if (showPollCreator && pollQuestion) {
        payload.formData.poll = {
          question: pollQuestion,
          options: pollOptions.filter((opt) => opt.trim() !== ''),
        };
      }

      await createPost(payload).unwrap();
      setNewPostContent('');
      setSelectedImage(null);
      setImagePreview(null);
      setPollQuestion('');
      setPollOptions(['', '']);
      setShowPollCreator(false);
      toastService.success('Posted to networking feed!');
    } catch (err) {
      toastService.error('Failed to create post');
    }
  };

  const handleVote = async (postId, optionId) => {
    try {
      await voteInPoll({ postId, optionId }).unwrap();
      toastService.success('Vote recorded!');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to vote');
    }
  };

  const addPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const updatePollOption = (index, value) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    setPollOptions(newOptions);
  };

  const timeAgo = (dateString) => {
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    const daysDifference = Math.round((new Date(dateString) - new Date()) / (1000 * 60 * 60 * 24));
    if (Math.abs(daysDifference) < 1) {
      const hoursDifference = Math.round((new Date(dateString) - new Date()) / (1000 * 60 * 60));
      if (Math.abs(hoursDifference) < 1) {
         const minutes = Math.round((new Date(dateString) - new Date()) / (1000 * 60));
         return rtf.format(minutes, 'minute');
      }
      return rtf.format(hoursDifference, 'hour');
    }
    return rtf.format(daysDifference, 'day');
  };

  if (isLoading && page === 1) return <Loading />;

  const posts = data?.data || [];
  const pagination = data?.pagination || {};

  return (
    <div className="space-y-8 max-w-4xl mx-auto px-2 sm:px-0 mb-12">
      <Tabs defaultValue={activeFeed} value={activeFeed} className="w-full" onValueChange={(val) => {
        setActiveFeed(val);
        setPage(1);
      }}>
        {/* Feed Filter Tabs */}
        <div className="flex items-center justify-between mb-8 px-4 sm:px-0">
          <TabsList className="bg-slate-50 p-1.5 rounded-2xl border border-slate-100/50">
            {mode === 'venue' && (
              <TabsTrigger value="venue" className="text-[10px] px-6 py-2">
                <Icon name="Location" className="w-3.5 h-3.5 mr-2" />
                Venue
              </TabsTrigger>
            )}
            {mode === 'global' && (
              <TabsTrigger value="global" className="text-[10px] px-6 py-2">
                <Icon name="Globe" className="w-3.5 h-3.5 mr-2" />
                Global
              </TabsTrigger>
            )}
            <TabsTrigger value="me" className="text-[10px] px-6 py-2">
              <Icon name="User" className="w-3.5 h-3.5 mr-2" />
              My Posts
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Create Post Action */}
        <div className="bg-white rounded-[2.5rem] p-8 sm:p-10 shadow-2xl shadow-slate-200/40 border border-slate-100/60 flex gap-6 sm:gap-8 mx-2 sm:mx-0 transition-all hover:shadow-primary/5 duration-500 mb-10">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-[1.5rem] overflow-hidden bg-slate-50 shrink-0 border-2 border-primary/20 shadow-xl group hover:scale-105 transition-transform flex items-center justify-center">
            {user?.profile_img ? (
              <img src={user.profile_img} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-white text-2xl font-black">
                {user?.name?.charAt(0) || 'U'}
              </div>
            )}
          </div>
          <form onSubmit={handlePostSubmit} className="flex-1 flex flex-col gap-6 relative">
            {!canPost && (
              <div className="absolute inset-0 z-20 bg-white/60 backdrop-blur-[2px] rounded-[2rem] flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-500">
                <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white mb-4 shadow-xl">
                  <Icon name="Lock" className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-1">Booking Required</h4>
                <p className="text-[10px] text-slate-500 font-bold max-w-[200px]">Check in to this venue or get a subscription to share updates</p>
              </div>
            )}
            <div className="relative group">
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder={canPost ? "Share an update or ask a question..." : "Join the community to post"}
                disabled={!canPost}
                className="w-full bg-slate-50/50 border-2 border-transparent focus:border-primary/20 focus:bg-white focus:ring-0 resize-none rounded-[2rem] p-6 text-[15px] text-slate-700 font-semibold min-h-[120px] transition-all placeholder:text-slate-300 shadow-inner"
                // required // Removed required to allow image-only posts
              />
            </div>

            {imagePreview && (
              <div className="relative w-full max-w-sm mx-auto mb-4 animate-in fade-in zoom-in duration-300">
                <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded-3xl border-4 border-white shadow-xl" />
                <button 
                  type="button"
                  onClick={() => { setSelectedImage(null); setImagePreview(null); }}
                  className="absolute -top-3 -right-3 w-8 h-8 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-500 transition-colors"
                >
                  <Icon name="Close" className="w-4 h-4" />
                </button>
              </div>
            )}

            {showPollCreator && (
              <div className="bg-slate-50/80 backdrop-blur-sm rounded-[2rem] p-6 space-y-4 animate-in fade-in slide-in-from-top-4 border border-slate-100 shadow-sm">
                 <div className="flex items-center gap-3 mb-2 px-2">
                   <div className="p-2 bg-white rounded-xl shadow-sm">
                     <Icon name="Note" className="w-5 h-5 text-primary" />
                   </div>
                   <h5 className="text-sm font-black text-slate-800 uppercase tracking-widest">Create a Poll</h5>
                 </div>
                 <input 
                    type="text" 
                    placeholder="What would you like to ask?" 
                    value={pollQuestion}
                    onChange={(e) => setPollQuestion(e.target.value)}
                    className="w-full bg-white border-none focus:ring-2 focus:ring-primary/10 rounded-2xl px-6 py-4 text-sm font-black text-slate-800 shadow-sm"
                 />
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                   {pollOptions.map((opt, idx) => (
                     <div key={idx} className="relative group/opt">
                       <input 
                          type="text" 
                          placeholder={`Option ${idx + 1}`}
                          value={opt}
                          onChange={(e) => updatePollOption(idx, e.target.value)}
                          className="w-full bg-white/80 border border-slate-100 focus:border-primary/30 focus:ring-0 rounded-xl px-5 py-3 text-xs font-bold text-slate-600 transition-all"
                       />
                     </div>
                   ))}
                   {pollOptions.length < 5 && (
                     <button 
                        type="button" 
                        onClick={addPollOption}
                        className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-200 rounded-xl px-5 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary hover:border-primary/30 hover:bg-white transition-all"
                     >
                       <Icon name="Plus" className="w-3.5 h-3.5" />
                       Add Option
                     </button>
                   )}
                 </div>
              </div>
            )}

            <div className="flex justify-between items-center px-2">
              <div className="flex gap-6 text-slate-400">
                 <button 
                    type="button" 
                    onClick={() => setShowPollCreator(!showPollCreator)}
                    className={`hover:text-primary transition-all flex items-center gap-2 group ${showPollCreator ? 'text-primary' : ''}`}
                 >
                   <div className={`p-2 rounded-xl transition-all ${showPollCreator ? 'bg-primary/10' : 'bg-slate-50 group-hover:bg-primary/5'}`}>
                     <Icon name="Note" className="w-5 h-5" />
                   </div>
                   <span className="text-[10px] font-black uppercase tracking-widest">Poll</span>
                 </button>
                  <button 
                    type="button" 
                    onClick={() => imageInputRef.current?.click()}
                    className={`hover:text-primary transition-all flex items-center gap-2 group ${imagePreview ? 'text-primary' : ''}`}
                  >
                    <div className={`p-2 rounded-xl transition-all ${imagePreview ? 'bg-primary/10' : 'bg-slate-50 group-hover:bg-primary/5'}`}>
                      <Icon name="CloudUploadThemeColour" className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest">Image</span>
                  </button>
                  <input 
                    type="file" 
                    ref={imageInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleImageChange} 
                  />
              </div>
              <Button 
                 type="submit" 
                 disabled={isCreating || isUploading || !newPostContent.trim()}
                 className="bg-slate-900 hover:bg-slate-800 text-white px-10 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest disabled:opacity-50 shadow-2xl shadow-slate-900/20 transition-all hover:scale-105 active:scale-95 border border-slate-800"
              >
                {isUploading ? 'Uploading...' : isCreating ? 'Sharing...' : 'Post Update'}
              </Button>
            </div>
          </form>
        </div>

        {/* Feed Stream */}
        <div className="space-y-8">
          {posts.length === 0 ? (
            <div className="bg-slate-50/40 rounded-[3rem] p-20 text-center border-2 border-dashed border-slate-100 flex flex-col items-center justify-center">
              <div className="w-20 h-20 bg-white rounded-3xl shadow-sm border border-slate-100 flex items-center justify-center mb-8">
                <Icon name="Note" className="w-10 h-10 text-slate-100" />
              </div>
              <h4 className="text-xl font-black text-slate-800 mb-2 tracking-tight">Community Stream is Empty</h4>
              <p className="text-xs text-slate-400 font-black uppercase tracking-[0.2em]">Be the first to spark a conversation</p>
            </div>
          ) : (
            posts.map(post => (
              <div key={post._id} className="bg-white rounded-[2.5rem] p-8 sm:p-10 shadow-2xl shadow-slate-200/30 border border-slate-100/50 hover:shadow-primary/5 transition-all duration-700 hover:-translate-y-1.5 group">
                <div className="flex items-start justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-[1rem] overflow-hidden bg-slate-100 border-2 border-white shadow-lg transition-transform group-hover:scale-110 duration-500">
                       <img 
                          src={post.author?.profile_img || `https://api.dicebear.com/7.x/initials/svg?seed=${post.author?.name || 'User'}&backgroundColor=060e20&textColor=ffffff`} 
                          alt={post.author?.name} 
                          className="w-full h-full object-cover" 
                       />
                    </div>
                    <div>
                      <h4 className="text-[17px] font-black text-slate-900 tracking-tight leading-tight">{post.author?.name}</h4>
                      <div className="flex items-center gap-3 mt-1.5">
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest opacity-70">{post.author?.designation || 'Professional'}</p>
                        {activeFeed !== 'venue' && post.entity?.name && (
                          <span className="text-[9px] bg-primary/10 text-primary px-2.5 py-1 rounded-full font-black uppercase tracking-widest flex items-center gap-1.5 border border-primary/10 shadow-sm">
                            <Icon name="Location" className="w-3 h-3" />
                            {post.entity.name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                     <Icon name="HistoryIcon" className="w-3.5 h-3.5 text-slate-400" />
                     <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{timeAgo(post.createdAt)}</span>
                  </div>
                </div>
                
                <p className="text-[16px] text-slate-700 leading-relaxed font-semibold mb-8 whitespace-pre-wrap px-1">
                  {post.content}
                </p>

                {post.image && (
                  <div className="mb-8 rounded-[2rem] overflow-hidden border border-slate-100 shadow-lg animate-in fade-in duration-700">
                    <img src={post.image} alt="Post content" className="w-full object-cover max-h-[500px]" />
                  </div>
                )}

                {post.poll && (
                  <div className="bg-slate-50/50 backdrop-blur-md rounded-[2rem] p-6 sm:p-8 mb-8 border border-slate-100 shadow-inner group/poll">
                     <h5 className="text-[15px] font-black text-slate-900 mb-6 flex items-center gap-3">
                       <div className="p-2 bg-primary/20 rounded-xl shadow-sm">
                         <Icon name="Note" className="w-4 h-4 text-primary" />
                       </div>
                       {post.poll.question}
                     </h5>
                     <div className="space-y-4">
                       {post.poll.options.map((opt) => {
                         const totalVotes = post.poll.options.reduce((acc, current) => acc + current.votes.length, 0);
                         const percentage = totalVotes > 0 ? Math.round((opt.votes.length / totalVotes) * 100) : 0;
                         const hasVoted = opt.votes.includes(currentUserId);
                         const anyVoted = post.poll.options.some(o => o.votes.includes(currentUserId));

                         return (
                           <button
                             key={opt._id}
                             onClick={() => !anyVoted && handleVote(post._id, opt._id)}
                             disabled={anyVoted}
                             className="w-full relative group/opt overflow-hidden rounded-2xl transition-all active:scale-[0.98]"
                           >
                             <div className={`flex items-center justify-between px-6 py-4 bg-white border border-slate-100 rounded-2xl text-[13px] font-black text-slate-700 relative z-10 transition-all ${!anyVoted ? 'hover:bg-slate-50 hover:border-primary/20 cursor-pointer' : 'cursor-default'} overflow-hidden`}>
                                <span className="relative z-20 flex items-center gap-3">
                                  {opt.text}
                                  {hasVoted && <Icon name="Verified" className="w-4 h-4 text-primary animate-in zoom-in" />}
                                </span>
                                <span className="relative z-20 font-black text-slate-400 group-hover/opt:text-primary transition-colors">{percentage}%</span>
                                
                                <div 
                                  className="absolute left-0 top-0 h-full bg-primary/5 transition-all duration-1000 ease-out z-0 origin-left" 
                                  style={{ width: `${percentage}%` }}
                                />
                             </div>
                           </button>
                         );
                       })}
                     </div>
                     <div className="flex items-center justify-between mt-6 px-2">
                       <p className="text-[11px] text-slate-400 font-black uppercase tracking-[0.15em] flex items-center gap-2">
                         <span className="w-1.5 h-1.5 rounded-full bg-slate-200"></span>
                         {post.poll.options.reduce((acc, opt) => acc + opt.votes.length, 0)} Total Votes
                       </p>
                       <span className="text-[10px] text-slate-300 font-bold italic">Poll results are live</span>
                     </div>
                  </div>
                )}
                
                <div className="flex items-center gap-8 px-2">
                   <button className="flex items-center gap-2.5 text-slate-400 hover:text-red-500 transition-all group/action">
                      <div className="p-2 bg-slate-50 group-hover/action:bg-red-50 rounded-xl transition-all">
                        <Icon name="Heart" className="w-4.5 h-4.5" />
                      </div>
                      <span className="text-[11px] font-black tracking-widest">{post.likes?.length || 0}</span>
                   </button>
                   <button className="flex items-center gap-2.5 text-slate-400 hover:text-primary transition-all group/action">
                      <div className="p-2 bg-slate-50 group-hover/action:bg-primary/5 rounded-xl transition-all">
                        <Icon name="Note" className="w-4.5 h-4.5" />
                      </div>
                      <span className="text-[11px] font-black tracking-widest">{post.comments?.length || 0} REPLIES</span>
                   </button>
                </div>
              </div>
            ))
          )}
        </div>
        
        {pagination.page < pagination.pages && (
           <div className="text-center pt-10">
              <Button 
                 onClick={() => setPage(p => p + 1)}
                 disabled={isFetching}
                 className="bg-white border-2 border-slate-100 text-slate-600 hover:bg-slate-50 hover:border-slate-200 px-10 py-4 text-[11px] font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-slate-200/20 active:scale-95 flex items-center gap-3 mx-auto"
              >
                 {isFetching ? 'Loading...' : 'Load More Experiences'}
                 {!isFetching && <Icon name="Plus" className="w-4 h-4" />}
              </Button>
           </div>
        )}
      </Tabs>
    </div>
  );
};

export default CommunityFeed;
