import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { 
  useGetCommunityPostsQuery, 
  useGetGlobalPostsQuery,
  useGetMyPostsQuery,
  useCreateCommunityPostMutation,
  useVoteInPollMutation
} from '../../store/services/communityApi';
import { timeAgo, calculatePollStats } from './communityUtils';
import CommunityPostSkeleton from './CommunityPostSkeleton';
import Button from '../../components/common/Button';
import Icon from '../../components/Icon/Icon';
import toastService from '../../utils/toastService';
import useDocumentUpload from '../../hooks/useDocumentUpload';

import { Tabs, TabsList, TabsTrigger, TabsContent } from '../BookingOverview/ui/tabs';

const CommunityFeed = ({ venueId, canPost, mode = 'venue' }) => {
  const user = useSelector((s) => s.auth?.user);
  const currentUserId = user?.id || user?._id;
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
        const imgUrl = uploadResponse?.data?.optimizedImageUrl || uploadResponse?.data?.fileUrl || uploadResponse?.data?.imageUrl;
        if (imgUrl) {
          imageUrls.push(imgUrl);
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

  const posts = React.useMemo(() => data?.data || [], [data?.data]);
  const pagination = data?.pagination || {};

  if (isLoading && page === 1) {
    return (
      <div className="space-y-8 max-w-4xl mx-auto px-2 sm:px-0 mb-12 mt-4">
        <CommunityPostSkeleton />
        <CommunityPostSkeleton />
        <CommunityPostSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto px-2 sm:px-0 mb-12">
      <Tabs defaultValue={activeFeed} value={activeFeed} className="w-full" onValueChange={(val) => {
        setActiveFeed(val);
        setPage(1);
      }}>
        {/* Feed Filter Tabs */}
        <div className="flex items-center justify-between mb-8 px-4 sm:px-0">
          <TabsList className="bg-slate-50 p-2 rounded-2xl border border-slate-300 w-full">
            {mode === 'venue' && (
              <TabsTrigger value="venue" className="text-xs px-6 py-2">
                <Icon name={activeFeed === 'venue' ? "GlobeWhite" : "GlobeICON"} className="w-6 h-6 mr-2" />
                Venue
              </TabsTrigger>
            )}
            {mode === 'global' && (
              <TabsTrigger value="global" className="text-xs px-6 py-2">
                <Icon name={activeFeed === 'global' ? "GlobeWhite" : "GlobeICON"} className="w-6 h-6 mr-2" />
                Global
              </TabsTrigger>
            )}
            <TabsTrigger value="me" className="text-xs px-6 py-2">
              <Icon name={activeFeed === 'me' ? "ProfileWhite" : "User"} className="w-6 h-6 mr-2" />
              My Posts
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Create Post Action */}
        <div className="bg-white rounded-lg p-8 sm:p-10 shadow-2xl shadow-slate-400/30 border border-slate-300 flex gap-6 sm:gap-8 mx-2 sm:mx-0 transition-all hover:shadow-slate-400/40 duration-500 mb-10">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-[#0d9488] shrink-0 border-2 border-slate-300 group hover:scale-105 transition-transform flex items-center justify-center">
            <img 
              src={user?.profile_img || user?.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name || 'User'}&backgroundColor=060e20&textColor=ffffff`} 
              alt={user?.name || 'User'} 
              className="w-full h-full object-cover" 
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name || 'User'}&backgroundColor=060e20&textColor=ffffff`;
              }}
            />
          </div>
          <form onSubmit={handlePostSubmit} className="flex-1 flex flex-col gap-6 relative">
            {!canPost && (
              <div className="absolute inset-0 z-20 bg-white/60 backdrop-blur-[2px] rounded-lg flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-500">
                <div className="w-12 h-12 text-[#0d9488] rounded-lg border border-[#0d9488] flex items-center justify-center bg-white mb-4 shadow-xl">
                  <Icon name="Lock" className="w-8 h-8" />
                </div>
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-1">Access Restricted</h4>
                <p className="text-xs text-slate-500 font-bold max-w-[200px]">Check in to this venue or get an active subscription to post updates</p>
              </div>
            )}
            <div className="relative group">
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder={canPost ? "Share an update or ask a question..." : "Join the community to post"}
                disabled={!canPost}
                className="w-full bg-slate-50/50 border-2 border-slate-200 focus:border-slate-400 focus:bg-white focus:ring-0 resize-none rounded-2xl p-6 text-sm text-slate-700 font-semibold min-h-[120px] transition-all placeholder:text-slate-300 shadow-sm"
                // required // Removed required to allow image-only posts
              />
            </div>

            {imagePreview && (
              <div className="relative w-full max-w-sm mx-auto mb-4 animate-in fade-in zoom-in duration-300">
                <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded-lg border-4 border-white shadow-xl" />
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
              <div className="bg-slate-50/80 backdrop-blur-sm rounded-2xl p-6 space-y-4 animate-in fade-in slide-in-from-top-4 border border-slate-300 shadow-lg shadow-slate-300/20">
                 <div className="flex items-center gap-3 mb-2 px-2">
                   <div className="p-2 bg-white rounded-xl shadow-sm">
                     <Icon name="Note" className="w-5 h-5 text-[#0d9488]" />
                   </div>
                   <h5 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Create a Poll</h5>
                 </div>
                 <input 
                    type="text" 
                    placeholder="What would you like to ask?" 
                    value={pollQuestion}
                    onChange={(e) => setPollQuestion(e.target.value)}
                    className="w-full bg-white border border-slate-300 focus:ring-2 focus:ring-primary/10 rounded-2xl px-6 py-4 text-sm font-bold text-slate-800 shadow-md shadow-slate-300/10"
                 />
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                   {pollOptions.map((opt, idx) => (
                     <div key={idx} className="relative group/opt">
                       <input 
                          type="text" 
                          placeholder={`Option ${idx + 1}`}
                          value={opt}
                          onChange={(e) => updatePollOption(idx, e.target.value)}
                          className="w-full bg-white/80 border border-slate-300 focus:border-slate-400 focus:ring-0 rounded-xl px-5 py-3 text-xs font-bold text-slate-600 transition-all shadow-sm shadow-slate-300/10"
                       />
                     </div>
                   ))}
                   {pollOptions.length < 5 && (
                     <button 
                        type="button" 
                        onClick={addPollOption}
                        className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-350 rounded-xl px-5 py-3 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-[#0d9488] hover:border-slate-400 hover:bg-white transition-all"
                     >
                       <Icon name="Plus" className="w-4 h-4" />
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
                    className={`hover:text-[#0d9488] transition-all flex items-center gap-2 group ${showPollCreator ? 'text-[#0d9488]' : ''}`}
                 >
                   <div className={`p-2 rounded-xl transition-all ${showPollCreator ? 'bg-[#0d9488]/10' : 'bg-slate-50 group-hover:bg-[#0d9488]/5'}`}>
                     <Icon name="Note" className="w-5 h-5" />
                   </div>
                   <span className="text-xs font-bold uppercase tracking-widest">Poll</span>
                 </button>
                  <button 
                    type="button" 
                    onClick={() => imageInputRef.current?.click()}
                    className={`hover:text-[#0d9488] transition-all flex items-center gap-2 group ${imagePreview ? 'text-[#0d9488]' : ''}`}
                  >
                    <div className={`p-2 rounded-xl transition-all ${imagePreview ? 'bg-[#0d9488]/10' : 'bg-slate-50 group-hover:bg-[#0d9488]/5'}`}>
                      <Icon name="CloudUploadThemeColour" className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest">Image</span>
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
                 className="bg-slate-900 hover:bg-slate-800 text-white px-10 py-4 rounded-2xl text-xs font-bold uppercase tracking-widest disabled:opacity-50 shadow-2xl shadow-slate-900/20 transition-all hover:scale-105 active:scale-95 border border-slate-800"
              >
                {isUploading ? 'Uploading...' : isCreating ? 'Sharing...' : 'Post Update'}
              </Button>
            </div>
          </form>
        </div>

        {/* Feed Stream */}
        <div className="space-y-8">
          {posts.length === 0 ? (
            <div className="bg-slate-50/40 rounded-lg p-20 text-center border-2 border-dashed border-slate-300 flex flex-col items-center justify-center shadow-lg shadow-slate-200/30">
              <div className="w-20 h-20 bg-white rounded-lg shadow-sm border border-slate-100 flex items-center justify-center mb-8">
                <Icon name="Note" className="w-10 h-10 text-slate-100" />
              </div>
              <h4 className="text-xl font-bold text-slate-800 mb-2 tracking-tight">Community Stream is Empty</h4>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.2em]">Be the first to spark a conversation</p>
            </div>
          ) : (
            posts.map(post => (
              <div key={post._id} className="bg-white rounded-lg p-8 sm:p-10 shadow-2xl shadow-slate-400/30 border border-slate-300 hover:shadow-slate-400/40 transition-all duration-700 hover:-translate-y-1.5 group">
                <div className="flex items-start justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border-2 border-slate-300 shadow-md shadow-slate-300/30 transition-transform group-hover:scale-110 duration-500">
                       <img 
                          src={post.author?.profile_img || post.author?.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${post.author?.name || 'User'}&backgroundColor=060e20&textColor=ffffff`} 
                          alt={post.author?.name} 
                          className="w-full h-full object-cover" 
                       />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-900 tracking-tight leading-tight">{post.author?.name}</h4>
                      <div className="flex items-center gap-3 mt-1.5">
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest opacity-70">{post.author?.designation || 'Professional'}</p>
                        {activeFeed !== 'venue' && post.entity?.name && (
                          <span className="text-[9px] bg-[#0d9488]/10 text-[#0d9488] px-2.5 py-1 rounded-full font-bold uppercase tracking-widest flex items-center gap-1.5 border border-primary/10 shadow-sm">
                            <Icon name="Location" className="w-3 h-3" />
                            {post.entity.name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                     <Icon name="HistoryIcon" className="w-4 h-4 text-slate-400" />
                     <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">{timeAgo(post.createdAt)}</span>
                  </div>
                </div>
                
                <p className="text-base text-slate-700 leading-relaxed font-semibold mb-8 whitespace-pre-wrap px-1">
                  {post.content}
                </p>

                {(post.images?.[0] || post.image) && (
                  <div className="mb-8 rounded-lg overflow-hidden border border-slate-300 shadow-lg shadow-slate-400/20 animate-in fade-in duration-700">
                    <img src={post.images?.[0] || post.image} alt="Post content" className="w-full object-cover max-h-[500px]" />
                  </div>
                )}

                {post.poll && (
                  <div className="bg-slate-50/50 backdrop-blur-md rounded-lg p-6 sm:p-8 mb-8 border border-slate-300 shadow-md shadow-slate-300/20 group/poll">
                     <h5 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-3">
                       <div className="p-2 bg-[#0d9488]/20 rounded-xl shadow-sm">
                         <Icon name="Note" className="w-4 h-4 text-[#0d9488]" />
                       </div>
                       {post.poll.question}
                     </h5>
                     <div className="space-y-4">
                       {(() => {
                         const stats = calculatePollStats(post.poll.options, currentUserId);
                         return stats.options.map((opt) => {
                           const { percentage, hasVoted } = opt;
                           const anyVoted = stats.anyVoted;

                         return (
                           <button
                             key={opt._id}
                             onClick={() => !anyVoted && handleVote(post._id, opt._id)}
                             disabled={anyVoted}
                             className="w-full relative group/opt overflow-hidden rounded-2xl transition-all active:scale-[0.98]"
                           >
                             <div className={`flex items-center justify-between px-6 py-4 bg-white border border-slate-300 rounded-2xl text-sm font-bold text-slate-700 relative z-10 transition-all shadow-sm shadow-slate-300/15 ${!anyVoted ? 'hover:bg-slate-50 hover:border-slate-400 cursor-pointer' : 'cursor-default'} overflow-hidden`}>
                                <span className="relative z-20 flex items-center gap-3">
                                  {opt.text}
                                  {hasVoted && <Icon name="Verified" className="w-4 h-4 text-[#0d9488] animate-in zoom-in" />}
                                </span>
                                <span className="relative z-20 font-bold text-slate-400 group-hover/opt:text-[#0d9488] transition-colors">{percentage}%</span>
                                
                                <div 
                                  className="absolute left-0 top-0 h-full bg-[#0d9488]/5 transition-all duration-1000 ease-out z-0 origin-left" 
                                  style={{ width: `${percentage}%` }}
                                />
                             </div>
                           </button>
                         );
                       });
                     })()}
                     </div>
                     <div className="flex items-center justify-between mt-6 px-2">
                       <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.15em] flex items-center gap-2">
                         <span className="w-2 h-2 rounded-full bg-slate-200"></span>
                         {calculatePollStats(post.poll.options, currentUserId).totalVotes} Total Votes
                       </p>
                       <span className="text-xs text-slate-300 font-bold italic">Poll results are live</span>
                     </div>
                  </div>
                )}
                
                <div className="flex items-center gap-8 px-2">
                   <button className="flex items-center gap-2.5 text-slate-400 hover:text-red-500 transition-all group/action">
                      <div className="p-2 bg-slate-50 group-hover/action:bg-red-50 rounded-xl transition-all">
                        <Icon name="Heart" className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold tracking-widest">{post.likes?.length || 0}</span>
                   </button>
                   <button className="flex items-center gap-2.5 text-slate-400 hover:text-[#0d9488] transition-all group/action">
                      <div className="p-2 bg-slate-50 group-hover/action:bg-[#0d9488]/5 rounded-xl transition-all">
                        <Icon name="Note" className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold tracking-widest">{post.comments?.length || 0} REPLIES</span>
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
                 className="bg-white border-2 border-slate-300 text-slate-600 hover:bg-slate-50 hover:border-slate-400 px-10 py-4 text-xs font-bold uppercase tracking-widest rounded-2xl transition-all shadow-lg shadow-slate-400/20 active:scale-95 flex items-center gap-3 mx-auto"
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
