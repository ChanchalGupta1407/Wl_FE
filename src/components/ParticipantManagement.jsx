import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faSearch,
  faUserPlus,
  faUserMinus,
  faTimes,
} from '@fortawesome/free-solid-svg-icons';
import {
  useAddParticipantsMutation,
  useRemoveParticipantMutation,
  useRenameConversationMutation,
  useLeaveConversationMutation,
} from '../store/services/api';
import { useSearchUsersQuery } from '../store/services/userApi';
import toastService from '../utils/toastService';

const ParticipantManagement = ({ conversation, onBack, onParticipantsUpdated }) => {
  const { user } = useSelector((state) => state.auth);
  const user_id = user?.id;

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsersToAdd, setSelectedUsersToAdd] = useState([]);
  const [newGroupName, setNewGroupName] = useState(conversation.name || '');

  const { data: searchResults, isLoading: isSearchingUsers } = useSearchUsersQuery(searchTerm, {
    skip: !searchTerm || searchTerm.length < 2,
  });

  const [addParticipants] = useAddParticipantsMutation();
  const [removeParticipant] = useRemoveParticipantMutation();
  const [renameConversation] = useRenameConversationMutation();

  const currentParticipantIds = conversation.participants.map((p) => p._id);

  const handleSelectUserToAdd = (selectedUser) => {
    if (selectedUsersToAdd.some((u) => u._id === selectedUser._id)) {
      setSelectedUsersToAdd(selectedUsersToAdd.filter((u) => u._id !== selectedUser._id));
    } else {
      setSelectedUsersToAdd([...selectedUsersToAdd, selectedUser]);
    }
  };

  const handleAddParticipants = async () => {
    if (selectedUsersToAdd.length === 0) {
      toastService.warn('Please select users to add.');
      return;
    }

    try {
      const newParticipantIds = selectedUsersToAdd.map((u) => u._id);
      await addParticipants({
        conversationId: conversation._id,
        newParticipantIds,
      }).unwrap();
      toastService.success('Participants added successfully!');
      setSelectedUsersToAdd([]);
      onParticipantsUpdated(); // Callback to refresh conversation data in ChatWidget
    } catch (err) {
      console.error('Failed to add participants:', err);
      toastService.error(err.data?.message || 'Failed to add participants.');
    }
  };

  const handleRemoveParticipant = async (participantId) => {
    try {
      await removeParticipant({
        conversationId: conversation._id,
        participantId,
      }).unwrap();
      toastService.success('Participant removed successfully!');
      onParticipantsUpdated(); // Callback to refresh conversation data in ChatWidget
    } catch (err) {
      console.error('Failed to remove participant:', err);
      toastService.error(err.data?.message || 'Failed to remove participant.');
    }
  };

  const handleRenameGroup = async () => {
    if (!newGroupName.trim()) {
      toastService.warn('Group name cannot be empty.');
      return;
    }
    try {
      await renameConversation({
        conversationId: conversation._id,
        name: newGroupName.trim(),
      }).unwrap();
      toastService.success('Group renamed successfully!');
      onParticipantsUpdated(); // Refresh conversation data
    } catch (err) {
      console.error('Failed to rename group:', err);
      toastService.error(err.data?.message || 'Failed to rename group.');
    }
  };

  const handleLeaveGroup = async () => {
    try {
      await leaveConversation(conversation._id).unwrap();
      toastService.success('Successfully left the group.');
      onBack(); // Go back to conversation list
      onParticipantsUpdated(); // Refresh conversation data
    } catch (err) {
      console.error('Failed to leave group:', err);
      toastService.error(err.data?.message || 'Failed to leave group.');
    }
  };

  return (
    <div className="participant-management-interface flex flex-col h-full">
      <div className="chat-header flex items-center p-2 border-b border-gray-200">
        <button onClick={onBack} className="mr-2 p-1 rounded-full hover:bg-gray-200">
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>
        <h3 className="text-lg font-semibold flex-1">Manage Participants</h3>
        {conversation.type === 'group' && conversation.admin === user_id && (
          <div className="flex items-center">
            <input
              type="text"
              placeholder="Group Name"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              className="w-32 p-1 border border-gray-300 rounded-md text-sm mr-2"
            />
            <button
              onClick={handleRenameGroup}
              className="bg-blue-500 text-white px-3 py-1 rounded-md text-sm hover:bg-blue-600"
              disabled={!newGroupName.trim()}
            >
              Rename
            </button>
          </div>
        )}
        <button
          onClick={handleAddParticipants}
          className="bg-blue-500 text-white px-3 py-1 rounded-md text-sm hover:bg-blue-600"
          disabled={selectedUsersToAdd.length === 0}
        >
          Add ({selectedUsersToAdd.length})
        </button>
        {conversation.type === 'group' &&
          conversation.participants.some((p) => p._id === user_id) && (
            <button
              onClick={handleLeaveGroup}
              className="bg-red-500 text-white px-3 py-1 rounded-md text-sm hover:bg-red-600 ml-2"
            >
              Leave Group
            </button>
          )}
      </div>

      <div className="p-2 border-b border-gray-200">
        <h4 className="text-md font-semibold mb-2">Current Participants:</h4>
        <div className="flex flex-wrap gap-2 mb-4">
          {conversation.participants.map((p) => (
            <span
              key={p._id}
              className="bg-gray-200 text-gray-800 text-xs px-2 py-1 rounded-full flex items-center"
            >
              {p.name}
              {p._id !== user_id && (
                <button
                  onClick={() => handleRemoveParticipant(p._id)}
                  className="ml-1 text-gray-600 hover:text-red-600"
                  title="Remove Participant"
                >
                  <FontAwesomeIcon icon={faUserMinus} size="sm" />
                </button>
              )}
            </span>
          ))}
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder="Search users to add..."
            className="w-full p-2 pl-8 border border-gray-300 rounded-md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <FontAwesomeIcon
            icon={faSearch}
            className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {selectedUsersToAdd.map((p) => (
            <span
              key={p._id}
              className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full flex items-center"
            >
              {p.name}
              <button
                onClick={() => handleSelectUserToAdd(p)}
                className="ml-1 text-blue-800 hover:text-blue-900"
              >
                <FontAwesomeIcon icon={faTimes} size="sm" />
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
            {searchResults.body.map((foundUser) => {
              const isAlreadyParticipant = currentParticipantIds.includes(foundUser._id);
              const isSelectedForAdding = selectedUsersToAdd.some((u) => u._id === foundUser._id);

              if (isAlreadyParticipant) return null; // Don't show current participants

              return (
                <li
                  key={foundUser._id}
                  className="flex items-center p-2 hover:bg-gray-100 cursor-pointer"
                  onClick={() => handleSelectUserToAdd(foundUser)}
                >
                  <div className="w-8 h-8 rounded-full bg-gray-300 mr-2 flex items-center justify-center">
                    {foundUser.name ? foundUser.name[0] : 'U'}
                  </div>
                  <span>
                    {foundUser.name} ({foundUser.email})
                  </span>
                  {isSelectedForAdding && (
                    <FontAwesomeIcon icon={faUserPlus} className="ml-auto text-green-500" />
                  )}
                </li>
              );
            })}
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

export default ParticipantManagement;
