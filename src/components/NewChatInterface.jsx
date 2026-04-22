import React, { useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
import Icon from './Icon/Icon';

import { useCreateConversationMutation } from '../store/services/api';
import { useSearchUsersQuery } from '../store/services/userApi'; // Assuming a user search API
import toastService from '../utils/toastService';
import Button from './common/Button';

const NewChatInterface = ({ onBack, onChatCreated }) => {
  // const dispatch = useDispatch();
  // const { user } = useSelector((state) => state.auth);
  // const user_id = user?.id;

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedParticipants, setSelectedParticipants] = useState([]);

  // Assuming a user search API endpoint exists in userApi.js
  const { data: searchResults, isLoading: isSearchingUsers } = useSearchUsersQuery(searchTerm, {
    skip: !searchTerm || searchTerm.length < 2,
  });

  const [createConversation] = useCreateConversationMutation();

  const handleSelectParticipant = (participant) => {
    if (!selectedParticipants.some((p) => p._id === participant._id)) {
      setSelectedParticipants([...selectedParticipants, participant]);
    } else {
      setSelectedParticipants(selectedParticipants.filter((p) => p._id !== participant._id));
    }
  };

  const handleCreateChat = async () => {
    if (selectedParticipants.length === 0) {
      toastService.warn('Please select at least one participant.');
      return;
    }

    try {
      const participantIds = selectedParticipants.map((p) => p._id);
      const response = await createConversation({
        participantIds: participantIds,
        type: participantIds.length > 1 ? 'group' : 'individual',
        name: participantIds.length > 1 ? 'New Group Chat' : undefined, // Prompt for name if group
      }).unwrap();

      toastService.success('Conversation created successfully!');
      onChatCreated(response.body._id); // Switch to the new chat
    } catch (err) {
      toastService.error(err.data?.message || 'Failed to create conversation.');
    }
  };

  return (
    <div className="new-chat-interface flex flex-col h-full bg-gray-50">
      <div className="chat-header flex items-center p-3 bg-white border-b border-gray-100 shadow-sm z-10">
        <Button 
          onClick={onBack} 
          className="mr-3 p-1.5 rounded-full hover:bg-gray-100 text-[#0d9488] transition-colors" 
          title="Back"
        >
          <Icon name="LeftArrow" className="w-5 h-5" />
        </Button>
        <h3 className="text-sm font-bold text-gray-800 flex-1">New Chat</h3>
        <Button
          onClick={handleCreateChat}
          className="px-4 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-teal-secondary to-teal-primary text-white shadow-sm hover:shadow-md transition-all active:scale-95"
          title="Create"
        >
          Create
        </Button>
      </div>

      <div className="p-3 bg-white border-b border-gray-100">
        <div className="relative">
          <input
            type="text"
            placeholder="Search users..."
            className="w-full p-2.5 pl-9 bg-gray-50 border border-gray-500 rounded-xl text-sm focus:ring-1 focus:ring-teal-primary focus:bg-white transition-all outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Icon
            name="Search"
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {selectedParticipants.map((p) => (
            <span
              key={p._id}
              className="bg-[#ccfbf1] text-[#0d9488] text-[10px] font-bold px-2 py-1 rounded-full flex items-center shadow-sm border border-[#0f766e]/10"
            >
              {p.name}
              <Button
                onClick={() => handleSelectParticipant(p)}
                className="ml-1.5 text-[#0d9488] hover:text-teal-dark p-0"
                title="Remove"
              >
                <Icon name="Close" size="sm" className="w-3 h-3" />
              </Button>
            </span>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {isSearchingUsers ? (
          <div className="flex items-center justify-center p-4">
            <Icon name="RefreshIcon" className="w-5 h-5 text-[#0d9488] animate-spin" />
          </div>
        ) : searchResults?.body?.length > 0 ? (
          <ul className="space-y-1">
            {searchResults.body.map((user) => (
              <li
                key={user._id}
                className="flex items-center p-2 rounded-xl hover:bg-white hover:shadow-sm cursor-pointer transition-all border border-transparent hover:border-gray-100"
                onClick={() => handleSelectParticipant(user)}
              >
                <div className="mr-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center bg-[#0d9488] text-white font-bold shadow-sm border-2 border-white">
                    {user.profile_img ? (
                      <img src={user.profile_img} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-sm">{user.name?.charAt(0) || 'U'}</span>
                    )}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-800 truncate">{user.name}</p>
                  <p className="text-[10px] text-gray-500 truncate">{user.email}</p>
                </div>
                {selectedParticipants.some((p) => p._id === user._id) ? (
                  <Icon name="CheckCircle" className="ml-auto text-[#0d9488] w-5 h-5" />
                ) : (
                  <Icon name="PlusThemeColour" className="ml-auto text-gray-300 w-5 h-5" />
                )}
              </li>
            ))}
          </ul>
        ) : searchTerm.length > 1 ? (
          <div className="text-center p-4 opacity-60">
            <Icon name="Search" className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-xs text-gray-500">No users found.</p>
          </div>
        ) : (
          <div className="text-center p-4 opacity-60">
             <Icon name="Users" className="w-8 h-8 text-gray-300 bg-[#0d9488] mx-auto mb-2" />
            <p className="text-xs text-gray-500">Search for people to start a chat.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewChatInterface;
