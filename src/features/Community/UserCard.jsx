import React from 'react';
import Icon from '@/components/Icon/Icon';
import Button from '@/components/common/Button';
import { useGetMutualConnectionsQuery } from '../../store/services/communityApi';

  const UserCard = ({ user, currentUserId, onConnect, onChat, connectionStatus, isLocalPresence, hideActionButton, connectionMessage, venueContext }) => {
  const isWP = user.role === 'professional' || user.role === 'Professional';
  const isMe = Boolean(user?._id && currentUserId && String(user._id) === String(currentUserId));

  const { data: mutualData } = useGetMutualConnectionsQuery(user._id, {
    skip: !user._id || isMe,
  });
  const mutualConnections = mutualData?.data || [];

  const getStatusLabel = () => {
    if (connectionStatus === 'accepted') return 'Connected';
    if (connectionStatus === 'pending') return 'Interest Sent';
    return 'Connect';
  };

  return (
    <div className={`p-5 sm:p-6 rounded-2xl border transition-all duration-500 bg-white group hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 relative overflow-hidden ${
      isLocalPresence 
        ? 'border-emerald-100 shadow-lg shadow-emerald-500/5 bg-gradient-to-br from-white via-white to-emerald-50/30' 
        : 'border-slate-100 shadow-md shadow-slate-200/40'
    }`}>
      {isLocalPresence && (
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-400/5 rounded-bl-full -z-10 transition-transform duration-500 group-hover:scale-110"></div>
      )}
      <div className="flex items-start gap-5">
        {/* Profile Image & Role Badge */}
        <div className="relative">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-200 shadow-md transition-all duration-500 group-hover:shadow-xl group-hover:-translate-y-1">
            {user.profile_img || user.photoURL ? (
              <img
                src={user.profile_img || user.photoURL}
                alt={user.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name || 'U')}&backgroundColor=060e20&textColor=ffffff`;
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-900 text-white text-2xl font-bold">
                {user.name?.charAt(0) || 'U'}
              </div>
            )}
          </div>
          {isWP && (
             <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white text-[10px] px-2.5 py-1 rounded-lg font-bold shadow-md border-2 border-white tracking-wider uppercase">
               WP
             </div>
          )}
        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-slate-900 truncate tracking-tight text-lg leading-tight flex items-center gap-2">
                <span className="truncate">{user.name}</span>
                {isMe && <span className="flex-shrink-0 text-[10px] text-teal-700 bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">You</span>}
              </h4>
              <p className="text-sm text-slate-500 truncate font-semibold mt-1 tracking-tight">{user.designation || 'Professional'}</p>
              <p className="text-[11px] text-slate-400 truncate uppercase tracking-widest font-bold mt-1 opacity-70 leading-tight">{user.company || 'WorkLeisure Member'}</p>
            </div>
            {isLocalPresence && (
              <span className="flex-shrink-0 flex items-center gap-1.5 text-[8px] text-[#0d9488] font-bold bg-emerald-50 px-2.5 py-1.5 rounded-full border border-emerald-100 tracking-widest uppercase shadow-sm">
                <span className="w-1.5 h-1.5 bg-[#0d9488] rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                LIVE
              </span>
            )}
          </div>
          
          {venueContext && (
            <div className="mt-1 text-[10px] text-slate-500 font-medium flex items-center gap-1">
              <Icon name="Location" className="w-3 h-3 text-emerald-500" />
              Met at <span className="font-bold text-slate-700">{venueContext}</span>
            </div>
          )}

          {!isMe && mutualConnections.length > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex -space-x-2 overflow-hidden">
                {mutualConnections.slice(0, 3).map((mutual) => (
                  <img
                    key={mutual._id}
                    className="inline-block h-5 w-5 rounded-full ring-2 ring-white"
                    src={mutual.profile_img || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(mutual.name || 'U')}`}
                    alt={mutual.name}
                  />
                ))}
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                {mutualConnections.length} mutual connection{mutualConnections.length !== 1 && 's'}
              </p>
            </div>
          )}

          {connectionMessage && (
            <div className="mt-3 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-md border border-slate-100 italic relative">
              <span className="absolute -left-1 -top-2 text-xl text-slate-200">"</span>
              {connectionMessage}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between gap-3 pt-4 border-t border-slate-100/80 relative z-10">
            {/* Social Links */}
            {(user.linkedin || user.website || isMe) && (
              <div className="flex items-center gap-2 pr-2">
                {user.linkedin && (
                  <a href={user.linkedin} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-[#0a66c2] hover:bg-blue-50 hover:border-blue-100 transition-all duration-300">
                     <Icon name="Linkedin" className="w-3.5 h-3.5" />
                  </a>
                )}
                {user.website && (
                  <a href={user.website} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-teal-600 hover:bg-teal-50 hover:border-teal-100 transition-all duration-300">
                     <Icon name="GlobeICON" className="w-3.5 h-3.5" />
                  </a>
                )}
                {isMe && (
                  <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider italic ml-1">Visible to others</div>
                )}
              </div>
            )}

            {/* Action Button */}
            {!isMe && connectionStatus !== 'accepted' && connectionStatus !== 'pending' && !hideActionButton && (
              <Button
                onClick={() => onConnect(user._id)}
                disabled={connectionStatus === 'pending'}
                className={`flex-1 justify-center px-4 py-2 text-[11px] font-bold uppercase tracking-wider rounded-xl transition-all ${
                  connectionStatus === 'pending'
                    ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                    : 'bg-slate-900 text-white hover:bg-teal-600 hover:shadow-lg hover:shadow-teal-500/20 active:scale-95'
                }`}
              >
                {getStatusLabel()}
              </Button>
            )}
            {connectionStatus === 'accepted' && (
              <Button
                onClick={() => onChat && onChat()}
                className="flex-1 justify-center px-4 py-2 text-[11px] uppercase border-2 border-teal-600 tracking-wider rounded-xl font-bold text-teal-600 bg-transparent hover:bg-teal-50 transition-all flex items-center gap-2 active:scale-95"
              >
                <Icon name="Comment" className="w-4 h-4" />
                CHAT
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserCard;
