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
import CommunityPost from './CommunityPost';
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
        <div className="flex items-center justify-between mb-6 sm:mb-8 px-2 sm:px-0">
          <TabsList className="bg-slate-50 p-1.5 sm:p-2 rounded-2xl border border-slate-300 w-full flex">
            {mode === 'venue' && (
              <TabsTrigger value="venue" className="text-[10px] sm:text-xs px-2 sm:px-6 py-2 flex-1 sm:flex-none">
                <Icon name="GlobeICON" className="w-4 h-4 sm:w-6 sm:h-6 mr-1.5 sm:mr-2" />
                Venue
              </TabsTrigger>
            )}
            {mode === 'global' && (
              <TabsTrigger value="global" className="text-[10px] sm:text-xs px-2 sm:px-6 py-2 flex-1 sm:flex-none">
                <Icon name="GlobeICON" className="w-4 h-4 sm:w-6 sm:h-6 mr-1.5 sm:mr-2" />
                Global
              </TabsTrigger>
            )}
            <TabsTrigger value="me" className="text-[10px] sm:text-xs px-2 sm:px-6 py-2 flex-1 sm:flex-none">
              <Icon name="User" className="w-4 h-4 sm:w-6 sm:h-6 mr-1.5 sm:mr-2" />
              My Posts
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Create Post Action */}
        <div className="bg-white rounded-lg p-4 sm:p-10 shadow-2xl shadow-slate-400/30 border border-slate-300 flex flex-col sm:flex-row gap-4 sm:gap-8 mx-0 sm:mx-0 transition-all hover:shadow-slate-400/40 duration-500 mb-8 sm:mb-10 relative overflow-hidden">
            <div className="w-10 h-10 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-[#0d9488] shrink-0 border-2 border-slate-300 group hover:scale-105 transition-transform flex items-center justify-center">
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
          <form onSubmit={handlePostSubmit} className="flex-1 flex flex-col gap-4 sm:gap-6 relative min-w-0">
            {!canPost && (
              <div className="absolute inset-0 z-20 bg-white/60 backdrop-blur-[2px] rounded-lg flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-500">
                <div className="w-12 h-12 text-[#0d9488] rounded-lg border border-[#0d9488] flex items-center justify-center bg-white mb-4 shadow-xl">
                  <Icon name="Lock" className="w-8 h-8" />
                </div>
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-1">Access Restricted</h4>
                <p className="text-xs text-slate-500 font-bold max-w-[200px]">Requires an active Weekly / Monthly / Yearly subscription to post updates</p>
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
                   <Icon name="Audit" className="w-6 h-6" style={{ filter: 'brightness(0) saturate(100%) invert(37%) sepia(98%) saturate(388%) hue-rotate(140deg)' }} />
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
                       <Icon name="PlusThemeColour" className="w-4 h-4" />
                       Add Option
                     </button>
                   )}
                 </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 px-1 sm:px-2">
              <div className="flex gap-4 sm:gap-6 text-slate-400 items-center justify-start">
                 <button 
                    type="button" 
                    onClick={() => setShowPollCreator(!showPollCreator)}
                    className={`hover:text-[#0d9488] transition-all flex items-center gap-1.5 sm:gap-2 group ${showPollCreator ? 'text-[#0d9488]' : ''}`}
                 >
                   <Icon name="Audit" className="w-5 h-5 sm:w-6 sm:h-6 transition-all group-hover:scale-110" style={{ filter: 'brightness(0) saturate(100%) invert(37%) sepia(98%) saturate(388%) hue-rotate(140deg)' }} />
                   <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest">Poll</span>
                 </button>
                  <button 
                    type="button" 
                    onClick={() => imageInputRef.current?.click()}
                    className={`hover:text-[#0d9488] transition-all flex items-center gap-1.5 sm:gap-2 group ${imagePreview ? 'text-[#0d9488]' : ''}`}
                  >
                    <Icon name="CloudUploadThemeColour" className="w-5 h-5 sm:w-6 sm:h-6 transition-all group-hover:scale-110" />
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest">Image</span>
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
                 className="bg-slate-900 hover:bg-slate-800 text-white px-6 sm:px-10 py-3 sm:py-4 rounded-xl sm:rounded-2xl text-[10px] sm:text-xs font-bold uppercase tracking-widest disabled:opacity-50 shadow-2xl shadow-slate-900/20 transition-all hover:scale-[1.02] active:scale-95 border border-slate-800 w-full sm:w-auto mt-2 sm:mt-0"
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
                <Icon name="Audit" className="w-10 h-10 text-slate-100" style={{ filter: 'brightness(0) invert(0.8)' }} />
              </div>
              <h4 className="text-xl font-bold text-slate-800 mb-2 tracking-tight">Community Stream is Empty</h4>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.2em]">Be the first to spark a conversation</p>
            </div>
          ) : (
            posts.map(post => (
              <CommunityPost
                key={post._id}
                post={post}
                activeFeed={activeFeed}
                handleVote={handleVote}
                currentUserId={currentUserId}
              />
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
                 {!isFetching && <Icon name="PlusThemeColour" className="w-4 h-4" />}
              </Button>
           </div>
        )}
      </Tabs>
    </div>
  );
};

export default CommunityFeed;
