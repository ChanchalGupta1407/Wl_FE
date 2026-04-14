import React from 'react';
import Icon from '@/components/Icon/Icon';
import Button from '@/components/common/Button';

  const UserCard = ({ user, currentUserId, onConnect, onChat, connectionStatus, isLocalPresence, hideActionButton }) => {
  const isWP = user.role === 'professional' || user.role === 'Professional';
  const isMe = Boolean(user?._id && currentUserId && String(user._id) === String(currentUserId));

  const getStatusLabel = () => {
    if (connectionStatus === 'accepted') return 'Connected';
    if (connectionStatus === 'pending') return 'Interest Sent';
    return 'Connect';
  };

  return (
    <div className={`p-6 rounded-[2.5rem] border transition-all duration-700 bg-white group hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1 ${
      isLocalPresence 
        ? 'border-emerald-100 shadow-xl shadow-emerald-500/5 bg-gradient-to-br from-white to-emerald-50/10' 
        : 'border-slate-100 shadow-lg shadow-slate-200/40'
    }`}>
      <div className="flex items-start gap-5">
        {/* Profile Image & Role Badge */}
        <div className="relative">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-[1.5rem] overflow-hidden bg-slate-50 flex-shrink-0 border-2 border-white shadow-xl transition-all duration-700 group-hover:scale-105 group-hover:rounded-[2rem] group-hover:rotate-3">
            {user.profile_img || user.photoURL ? (
              <img
                src={user.profile_img || user.photoURL}
                alt={user.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name || 'U')}&backgroundColor=060e20&textColor=ffffff`;
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-white text-2xl font-black">
                {user.name?.charAt(0) || 'U'}
              </div>
            )}
          </div>
          {isWP && (
             <div className="absolute -bottom-1 -right-1 bg-[#0d9488] text-white text-[9px] px-2 py-1 rounded-lg font-black shadow-lg border-2 border-white tracking-widest uppercase">
               WP
             </div>
          )}
        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-black text-slate-900 truncate tracking-tight text-lg leading-tight flex items-center gap-2">
                {user.name} 
                {isMe && <span className="text-[10px] text-[#0d9488] bg-[#0d9488]/10 px-2 py-0.5 rounded-full font-black uppercase tracking-widest">You</span>}
              </h4>
              <p className="text-xs text-slate-500 truncate font-bold mt-1 tracking-tight">{user.designation || 'Professional'}</p>
              <p className="text-[10px] text-slate-400 truncate uppercase tracking-widest font-black mt-0.5 opacity-60 leading-tight">{user.company || 'WorkLeisure Member'}</p>
            </div>
            {isLocalPresence && (
              <span className="flex items-center gap-1.5 text-[8px] text-emerald-500 font-black bg-emerald-50 px-2.5 py-1.5 rounded-full border border-emerald-100 tracking-widest uppercase shadow-sm">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                LIVE
              </span>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 pt-4 border-t border-slate-50">
            {/* Social Links */}
            {(user.linkedin || user.website || isMe) && (
              <div className="flex items-center gap-3 pr-2">
                {user.linkedin && (
                  <a href={user.linkedin} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:text-[#0d9488] hover:bg-[#0d9488]/5 transition-all duration-300">
                     <Icon name="Linkedin" className="w-4 h-4" />
                  </a>
                )}
                {user.website && (
                  <a href={user.website} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:text-[#0d9488] hover:bg-[#0d9488]/5 transition-all duration-300">
                     <Icon name="GlobeICON" className="w-4 h-4" />
                  </a>
                )}
                {isMe && (
                  <div className="text-[10px] text-slate-300 font-bold uppercase tracking-widest italic">Visible to others</div>
                )}
              </div>
            )}

            {/* Action Button */}
            {!isMe && connectionStatus !== 'accepted' && connectionStatus !== 'pending' && !hideActionButton && (
              <Button
                onClick={() => onConnect(user._id)}
                disabled={connectionStatus === 'pending'}
                className={`flex-1 justify-center px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-xl hover:scale-105 active:scale-95 ${
                  connectionStatus === 'pending'
                    ? 'bg-slate-50 text-slate-300 border border-slate-100 cursor-not-allowed shadow-none'
                    : 'bg-[#20B08E] text-white shadow-[#20B08E]/20'
                }`}
              >
                {getStatusLabel()}
              </Button>
            )}
            {connectionStatus === 'accepted' && (
              <Button
                onClick={() => onChat && onChat()}
                className="flex-1 justify-center px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl bg-gradient-to-r from-teal-500 to-[#20B08E] text-white hover:opacity-90 transition-all shadow-xl shadow-[#20B08E]/20 flex items-center gap-2 hover:scale-105 active:scale-95"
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
