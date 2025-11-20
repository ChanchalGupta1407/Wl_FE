import React, { useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
import Icon from './Icon/Icon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faUserPlus, faTimes } from '@fortawesome/free-solid-svg-icons';
import { useCreateConversationMutation } from '../store/services/api';
import { useSearchUsersQuery } from '../store/services/userApi'; // Assuming a user search API
import toastService from '../utils/toastService';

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
    <div className="new-chat-interface flex flex-col h-full">
      <div className="chat-header flex items-center p-2 border-b border-gray-200">
        <button onClick={onBack} className="mr-2 p-1 rounded-full hover:bg-gray-200">
          <FontAwesomeIcon icon={faArrowLeft} /> {/* TODO: Replace with Deotech Solutions Icon. */}
        </button>
        <h3 className="text-lg font-semibold flex-1">New Chat</h3>
        <button
          onClick={handleCreateChat}
          className="bg-blue-500 text-white px-3 py-1 rounded-md text-sm hover:bg-blue-600"
        >
          Create
        </button>
      </div>

      <div className="p-2 border-b border-gray-200">
        <div className="relative">
          <input
            type="text"
            placeholder="Search users..."
            className="w-full p-2 pl-8 border border-gray-300 rounded-md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Icon
            name="Search"
            className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {selectedParticipants.map((p) => (
            <span
              key={p._id}
              className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full flex items-center"
            >
              {p.name}
              <button
                onClick={() => handleSelectParticipant(p)}
                className="ml-1 text-blue-800 hover:text-blue-900"
              >
                <FontAwesomeIcon icon={faTimes} size="sm" />{' '}
                {/* TODO: Replace with Deotech Solutions Icon. */}
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {isSearchingUsers ? (
          <p>Searching...</p>
        ) : searchResults?.body?.length > 0 ? (
          <ul>
            {searchResults.body.map((user) => (
              <li
                key={user._id}
                className="flex items-center p-2 hover:bg-gray-100 cursor-pointer"
                onClick={() => handleSelectParticipant(user)}
              >
                <div className="w-8 h-8 rounded-full bg-gray-300 mr-2 flex items-center justify-center">
                  {user.name ? user.name[0] : 'U'}
                </div>
                <span>
                  {user.name} ({user.email})
                </span>
                {selectedParticipants.some((p) => p._id === user._id) && (
                  <FontAwesomeIcon icon={faUserPlus} className="ml-auto text-green-500" />
                )}
              </li>
            ))}
          </ul>
        ) : searchTerm.length > 1 ? (
          <p>No users found.</p>
        ) : (
          <p>Start typing to search for users.</p>
        )}
      </div>
    </div>
  );
};

export default NewChatInterface;
