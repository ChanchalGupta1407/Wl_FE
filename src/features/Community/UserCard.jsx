import React from 'react';
import Icon from '@/components/Icon/Icon';
import Button from '@/components/common/Button';

  const UserCard = ({ user, currentUserId, onConnect, onChat, connectionStatus, isLocalPresence, hideActionButton }) => {
  const isWP = user.role === 'professional' || user.role === 'Professional';
  const isMe = user._id === currentUserId;

  const getStatusLabel = () => {
    if (connectionStatus === 'accepted') return 'Connected';
    if (connectionStatus === 'pending') return 'Interest Sent';
    return 'Connect';
  };

  return (
    <div className={`p-4 rounded-2xl border ${isLocalPresence ? 'border-primary bg-primary/5' : 'border-gray-100'} hover:shadow-md transition bg-white`}>
      <div className="flex items-start gap-4">
        {/* Profile Image & Role Badge */}
        <div className="relative">
          <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border-2 border-white shadow-sm">
            {user.profile_img ? (
              <img src={user.profile_img} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-teal-primary text-white text-xl font-bold">
                {user.name?.charAt(0) || 'U'}
              </div>
            )}
          </div>
          {isWP && (
             <div className="absolute -bottom-1 -right-1 bg-primary text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold shadow-sm border border-white">
               WP
             </div>
          )}
        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-gray-800 truncate">{user.name} {isMe && '(You)'}</h4>
            {user.isHereNow && (
              <span className="flex items-center gap-1 text-[10px] text-green-500 font-bold bg-green-50 px-2 py-0.5 rounded-full animate-pulse">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                Here Now
              </span>
            )}
            {!user.isHereNow && user.visitCount >= 3 && (
              <span className="text-[10px] text-gray-400 font-medium bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100 italic">
                Regular here ({user.visitCount} visits last 30d)
              </span>
            )}
          </div>
          <p className="text-xs text-gray-600 truncate font-medium">{user.designation || 'Professional'}</p>
          <p className="text-[11px] text-gray-400 truncate">{user.company || 'WorkLeisure Member'}</p>

          <div className="mt-3 flex items-center gap-3">
            {/* Social Links */}
            <div className="flex items-center gap-2">
              {user.linkedin && (
                <a href={user.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition">
                   <Icon name="Linkedin" className="w-4 h-4" />
                </a>
              )}
              {user.website && (
                <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary transition">
                   <Icon name="GlobeICON" className="w-4 h-4" />
                </a>
              )}
            </div>

            {/* Action Button */}
            {/* Action Button */}
            {!isMe && connectionStatus !== 'accepted' && !hideActionButton && (
              <Button
                onClick={() => onConnect(user._id)}
                disabled={connectionStatus === 'pending'}
                className={`ml-auto px-3 py-1 text-xs font-bold rounded-lg ${
                  connectionStatus === 'pending'
                    ? 'bg-gray-100 text-gray-400'
                    : 'bg-primary white-text shadow-sm'
                }`}
              >
                {getStatusLabel()}
              </Button>
            )}
            {connectionStatus === 'accepted' && (
              <Button
                onClick={() => onChat && onChat()}
                className="ml-auto px-3 py-1 text-xs font-bold rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition flex items-center gap-1.5"
              >
                <Icon name="Chat" className="w-3 h-3" />
                Message
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserCard;
