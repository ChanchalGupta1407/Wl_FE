import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  useLikePostMutation,
  useAddCommentMutation,
  useDeleteCommentMutation,
  useUpdateCommunityPostMutation,
  useDeleteCommunityPostMutation,
} from '../../store/services/communityApi';
import { timeAgo, calculatePollStats } from './communityUtils';
import Icon from '../../components/Icon/Icon';
import Button from '../../components/common/Button';
import toastService from '../../utils/toastService';

const CommunityPost = ({ post, activeFeed, handleVote, currentUserId }) => {
  const [likePost] = useLikePostMutation();
  const [addComment] = useAddCommentMutation();
  const [deleteComment] = useDeleteCommentMutation();
  const [updatePost] = useUpdateCommunityPostMutation();
  const [deletePost] = useDeleteCommunityPostMutation();

  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [showMenu, setShowMenu] = useState(false);

  const isAuthor = post.author?._id === currentUserId || post.author === currentUserId;
  const hasLiked = post.likes?.includes(currentUserId);

  const handleLike = async () => {
    try {
      await likePost(post._id).unwrap();
    } catch (err) {
      toastService.error('Failed to like post');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      await addComment({ postId: post._id, content: newComment }).unwrap();
      setNewComment('');
    } catch (err) {
      toastService.error('Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment({ postId: post._id, commentId }).unwrap();
    } catch (err) {
      toastService.error('Failed to delete comment');
    }
  };

  const handleUpdatePost = async () => {
    if (!editContent.trim()) return;
    try {
      await updatePost({ postId: post._id, content: editContent }).unwrap();
      setIsEditing(false);
      toastService.success('Post updated');
    } catch (err) {
      toastService.error('Failed to update post');
    }
  };

  const handleDeletePost = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await deletePost(post._id).unwrap();
        toastService.success('Post deleted');
      } catch (err) {
        toastService.error('Failed to delete post');
      }
    }
  };

  return (
    <div className="bg-white rounded-lg p-8 sm:p-10 shadow-2xl shadow-slate-400/30 border border-slate-300 hover:shadow-slate-400/40 transition-all duration-700 hover:-translate-y-1.5 group relative">
      {/* Dropdown Menu for Author */}
      {isAuthor && (
        <div className="absolute top-6 right-6 z-10">
          <button onClick={() => setShowMenu(!showMenu)} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 transition-colors">
            <Icon name="DotsThree" className="w-6 h-6" />
          </button>
          {showMenu && (
            <div className="absolute right-0 mt-2 w-32 bg-white rounded-lg shadow-xl border border-slate-100 py-2">
              <button
                onClick={() => { setIsEditing(true); setShowMenu(false); }}
                className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                <Icon name="Edit" className="w-4 h-4" /> Edit
              </button>
              <button
                onClick={() => { handleDeletePost(); setShowMenu(false); }}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
              >
                <Icon name="Trash" className="w-4 h-4" /> Delete
              </button>
            </div>
          )}
        </div>
      )}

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
                  <Icon name="MapPin" className="w-3 h-3" />
                  {post.entity.name}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity pr-6">
          <Icon name="Clock" className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">{timeAgo(post.createdAt)}</span>
        </div>
      </div>
      
      {isEditing ? (
        <div className="mb-8 space-y-4">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full bg-slate-50 border-2 border-slate-200 focus:border-[#0d9488] rounded-xl p-4 text-sm text-slate-700 font-semibold min-h-[100px]"
          />
          <div className="flex gap-3 justify-end">
            <Button onClick={() => setIsEditing(false)} className="bg-slate-100 text-slate-600 px-4 py-2 rounded-lg text-xs font-bold hover:bg-slate-200">Cancel</Button>
            <Button onClick={handleUpdatePost} className="bg-[#0d9488] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-teal-700">Save</Button>
          </div>
        </div>
      ) : (
        <p className="text-base text-slate-700 leading-relaxed font-semibold mb-8 whitespace-pre-wrap px-1">
          {post.content}
        </p>
      )}

      {(post.images?.[0] || post.image) && (
        <div className="mb-8 rounded-lg overflow-hidden border border-slate-300 shadow-lg shadow-slate-400/20 animate-in fade-in duration-700">
          <img src={post.images?.[0] || post.image} alt="Post content" className="w-full object-cover max-h-[500px]" />
        </div>
      )}

      {post.poll && (
        <div className="bg-gradient-to-br from-slate-50 via-white to-slate-50/50 rounded-2xl p-6 sm:p-8 mb-8 border border-slate-200 shadow-xl shadow-slate-200/50 group/poll">
          <h5 className="text-base font-extrabold text-slate-800 mb-6 flex items-center gap-3.5 tracking-tight">
            <Icon name="Audit" className="w-6 h-6 flex-shrink-0" />
            <span>{post.poll.question}</span>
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
                    className="w-full relative group/opt overflow-hidden rounded-2xl transition-all active:scale-[0.99]"
                  >
                    <div className={`flex items-center justify-between px-6 py-4 rounded-2xl text-sm font-bold relative z-10 transition-all ${
                      hasVoted 
                        ? 'bg-teal-50/30 border-2 border-teal-500 text-teal-900 shadow-md shadow-teal-500/5' 
                        : anyVoted
                          ? 'bg-slate-50/40 border border-slate-200 text-slate-400 cursor-default'
                          : 'bg-white border border-slate-350 text-slate-700 hover:bg-slate-50 hover:border-slate-450 hover:text-slate-900 cursor-pointer shadow-sm'
                    } overflow-hidden`}>
                      <span className="relative z-20 flex items-center gap-3">
                        {opt.text}
                        {hasVoted && <Icon name="CheckCircle" className="w-5 h-5 animate-in zoom-in" />}
                      </span>
                      <span className={`relative z-20 font-bold ${
                        hasVoted ? 'text-teal-600' : 'text-slate-400 group-hover/opt:text-slate-800'
                      } transition-colors`}>{percentage}%</span>
                      
                      <div 
                        className={`absolute left-0 top-0 h-full transition-all duration-1000 ease-out z-0 origin-left ${
                          hasVoted ? 'bg-teal-500/10' : 'bg-slate-300/10'
                        }`} 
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
              <span className="w-2 h-2 rounded-full bg-slate-300"></span>
              {calculatePollStats(post.poll.options, currentUserId).totalVotes} Total Votes
            </p>
            <span className="text-xs text-slate-300 font-bold italic">Poll results are live</span>
          </div>
        </div>
      )}
      
      <div className="flex items-center gap-8 px-2 border-t border-slate-100 pt-4 mt-4">
        <button 
          onClick={handleLike}
          className={`flex items-center gap-2 transition-all group/action ${hasLiked ? 'text-red-500' : 'text-slate-400 hover:text-red-500'}`}
        >
          <Icon name={hasLiked ? "HeartSolid" : "Heart"} className="w-6 h-6 transition-transform group-hover/action:scale-110" />
          <span className="text-xs font-bold tracking-widest">{post.likes?.length || 0}</span>
        </button>
        <button 
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center gap-2 transition-all group/action ${showComments ? 'text-[#0d9488]' : 'text-slate-400 hover:text-[#0d9488]'}`}
        >
          <Icon name="Comment" className="w-6 h-6 transition-transform group-hover/action:scale-110" />
          <span className="text-xs font-bold tracking-widest">{post.comments?.length || 0} REPLIES</span>
        </button>
      </div>

      {showComments && (
        <div className="mt-6 space-y-6 px-2">
          {/* Comments List */}
          <div className="space-y-4">
            {post.comments?.map((comment) => (
              <div key={comment._id} className="flex gap-4">
                <img 
                  src={comment.author?.profile_img || `https://api.dicebear.com/7.x/initials/svg?seed=${comment.author?.name || 'User'}`} 
                  alt={comment.author?.name} 
                  className="w-8 h-8 rounded-lg object-cover"
                />
                <div className="flex-1 bg-slate-50 p-4 rounded-2xl rounded-tl-none border border-slate-100">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-sm font-bold text-slate-800">{comment.author?.name}</span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">{timeAgo(comment.createdAt)}</span>
                  </div>
                  <p className="text-sm text-slate-600 font-medium whitespace-pre-wrap">{comment.content}</p>
                </div>
                {(comment.author?._id === currentUserId || comment.author === currentUserId || isAuthor) && (
                  <button onClick={() => handleDeleteComment(comment._id)} className="text-slate-300 hover:text-red-500 self-start mt-2">
                    <Icon name="Close" className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Add Comment Input */}
          <form onSubmit={handleAddComment} className="flex gap-4 mt-4 relative">
            <img 
              src={`https://api.dicebear.com/7.x/initials/svg?seed=Me&backgroundColor=060e20&textColor=ffffff`} 
              alt="Me" 
              className="w-10 h-10 rounded-lg object-cover"
            />
            <div className="flex-1 relative">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a reply..."
                className="w-full bg-slate-50 border-2 border-slate-200 focus:border-[#0d9488] focus:bg-white rounded-full py-2.5 pl-5 pr-12 text-sm font-semibold transition-colors"
              />
              <button 
                type="submit" 
                disabled={!newComment.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#0d9488] text-white rounded-full flex items-center justify-center hover:bg-teal-700 disabled:opacity-50 transition-colors"
              >
                <Icon name="ArrowRight" className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default CommunityPost;
