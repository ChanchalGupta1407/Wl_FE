import React from 'react';
import Icon from '@/components/Icon/Icon';
import Button from '@/components/common/Button';
import { useGetMutualConnectionsQuery } from '../../store/services/communityApi';

  const UserCard = ({ user, currentUserId, onConnect, onChat, connectionStatus, isLocalPresence, hideActionButton, connectionMessage, venueContext }) => {
  const isWP = user.role === 'professional' || user.role === 'Professional';
  const isMe = Boolean(user?._id && currentUserId && String(user._id) === String(currentUserId));

  const getExternalUrl = (url) => {
    if (!url) return '';
    if (!/^https?:\/\//i.test(url)) {
      return `https://${url}`;
    }
    return url;
  };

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
    <div className={`p-4 sm:p-5 rounded-2xl border transition-all duration-500 bg-white group hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 relative overflow-hidden ${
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
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-200 shadow-md transition-all duration-500 group-hover:shadow-xl group-hover:-translate-y-1">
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

        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-slate-900 truncate tracking-tight text-lg leading-tight flex items-center gap-2">
                <span className="truncate">{user.name}</span>
                {isMe && <span className="flex-shrink-0 text-[10px] text-teal-700 bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">You</span>}
              </h4>
              <p className="text-[13px] sm:text-sm text-slate-600 truncate font-semibold mt-1 tracking-tight">{user.designation || 'Professional'}</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500 truncate uppercase tracking-widest font-bold mt-1.5 leading-tight flex items-center gap-1.5">
                <svg className="w-3 h-3 flex-shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                <span className="truncate">{user.company || 'WorkLeisure Member'}</span>
              </p>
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

          <div className="mt-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3 pt-4 border-t border-slate-100/80 relative z-10">
            {/* Social Links */}
            {(user.linkedin || user.website || isMe) && (
              <div className="flex items-center gap-2 pr-1 sm:pr-2">
                {user.linkedin && (
                  <a href={getExternalUrl(user.linkedin)} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[#0a66c2] hover:bg-blue-50 hover:border-blue-200 transition-all duration-300 shadow-sm">
                     <Icon name="Linkedin" className="w-6 h-6" />
                  </a>
                )}
                {user.website && (
                  <a href={getExternalUrl(user.website)} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-teal-600 hover:bg-teal-50 hover:border-teal-200 transition-all duration-300 shadow-sm">
                     <Icon name="GlobeICON" className="w-6 h-6" />
                  </a>
                )}
                {isMe && (
                  <div className="text-[9px] sm:text-[10px] text-slate-400 font-medium uppercase tracking-wider italic ml-1">Visible to others</div>
                )}
              </div>
            )}

            {/* Action Button */}
            {!isMe && connectionStatus !== 'accepted' && connectionStatus !== 'pending' && !hideActionButton && (
              <Button
                onClick={() => onConnect(user._id)}
                disabled={connectionStatus === 'pending'}
                className={`flex-1 justify-center px-2 sm:px-4 py-2.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider rounded-xl transition-all shadow-sm ${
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
                className="flex-1 justify-center px-2 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm uppercase border border-transparent tracking-wider rounded-xl font-bold text-white bg-teal-600 hover:bg-teal-700 shadow-sm transition-all flex items-center gap-1.5 sm:gap-2 active:scale-95"
              >
                <Icon name="Comment" className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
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
