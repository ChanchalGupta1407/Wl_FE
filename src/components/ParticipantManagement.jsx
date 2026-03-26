import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import Icon from './Icon/Icon';
import Button from './common/Button';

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
    <div className="participant-management-interface flex flex-col h-full bg-gray-50">
      <div className="chat-header flex items-center p-3 bg-white border-b border-gray-100 shadow-sm z-10">
        <Button 
          onClick={onBack} 
          className="mr-3 p-1.5 rounded-full hover:bg-gray-100 text-teal-primary transition-colors"
        >
          <Icon name="LeftArrow" className="w-5 h-5" />
        </Button>
        <h3 className="text-sm font-bold text-gray-800 flex-1">Participants</h3>
        <div className="flex items-center gap-2">
          {conversation.type === 'group' &&
            conversation.participants.some((p) => p._id === user_id) && (
              <Button
                onClick={handleLeaveGroup}
                className="px-3 py-1 text-[10px] font-bold rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
              >
                Leave
              </Button>
            )}
        </div>
      </div>

      <div className="p-3 bg-white border-b border-gray-100">
        {conversation.type === 'group' && conversation.admin === user_id && (
           <div className="flex items-center gap-2 mb-4">
             <input
               type="text"
               placeholder="Group Name"
               value={newGroupName}
               onChange={(e) => setNewGroupName(e.target.value)}
               className="flex-1 bg-gray-50 border-none rounded-xl py-2 px-4 text-sm focus:ring-1 focus:ring-teal-primary focus:bg-white transition-all outline-none"
             />
             <Button
               onClick={handleRenameGroup}
               className="px-4 py-2 rounded-lg text-xs font-bold bg-teal-primary white-text shadow-sm hover:shadow-md transition-all active:scale-95 disabled:opacity-50"
               disabled={!newGroupName.trim() || newGroupName.trim() === conversation.name}
             >
               Rename
             </Button>
           </div>
        )}

        <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">Current Participants</h4>
        <div className="flex flex-wrap gap-2 mb-4">
          {conversation.participants.map((p) => (
            <span
              key={p._id}
              className="bg-gray-100 text-gray-800 text-[10px] font-bold px-2 py-1.5 rounded-full flex items-center border border-gray-200"
            >
              {p.name}
              {p._id !== user_id && conversation.admin === user_id && (
                <Button
                  onClick={() => handleRemoveParticipant(p._id)}
                  className="ml-1.5 text-gray-400 hover:text-red-500 p-0"
                  title="Remove Participant"
                >
                  <Icon name="Minus" className="w-3 h-3" />
                </Button>
              )}
            </span>
          ))}
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder="Invite more people..."
            className="w-full p-2.5 pl-9 bg-gray-50 border-none rounded-xl text-sm focus:ring-1 focus:ring-teal-primary focus:bg-white transition-all outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Icon
            name="Search"
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4"
          />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex flex-wrap gap-1">
            {selectedUsersToAdd.map((p) => (
              <span
                key={p._id}
                className="bg-teal-light text-teal-primary text-[10px] font-bold px-2 py-1 rounded-full flex items-center border border-teal-primary/10"
              >
                {p.name}
                <Button
                  onClick={() => handleSelectUserToAdd(p)}
                  className="ml-1.5 text-teal-primary hover:text-teal-dark"
                >
                  <Icon name="Close" className="w-2.5 h-2.5" />
                </Button>
              </span>
            ))}
          </div>
          {selectedUsersToAdd.length > 0 && (
            <Button
              onClick={handleAddParticipants}
              className="px-4 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-teal-secondary to-teal-primary white-text shadow-sm hover:shadow-md transition-all active:scale-95"
            >
              Add {selectedUsersToAdd.length}
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {isSearchingUsers ? (
          <div className="flex items-center justify-center p-4">
             <Icon name="RefreshIcon" className="w-5 h-5 text-teal-primary animate-spin" />
          </div>
        ) : searchResults?.body?.length > 0 ? (
          <ul className="space-y-1">
            {searchResults.body.map((foundUser) => {
              const isAlreadyParticipant = currentParticipantIds.includes(foundUser._id);
              const isSelectedForAdding = selectedUsersToAdd.some((u) => u._id === foundUser._id);

              if (isAlreadyParticipant) return null;

              return (
                <li
                  key={foundUser._id}
                  className="flex items-center p-2 rounded-xl hover:bg-white hover:shadow-sm cursor-pointer transition-all border border-transparent hover:border-gray-100"
                  onClick={() => handleSelectUserToAdd(foundUser)}
                >
                  <div className="mr-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center bg-teal-primary text-white font-bold shadow-sm border-2 border-white">
                      {foundUser.profile_img ? (
                        <img src={foundUser.profile_img} alt={foundUser.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-sm">{foundUser.name?.charAt(0) || 'U'}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-800 truncate">{foundUser.name}</p>
                    <p className="text-[10px] text-gray-500 truncate">{foundUser.email}</p>
                  </div>
                  {isSelectedForAdding ? (
                    <Icon name="CheckCircle" className="ml-auto text-teal-primary w-5 h-5" />
                  ) : (
                    <Icon name="PlusThemeColour" className="ml-auto text-gray-300 w-5 h-5" />
                  )}
                </li>
              );
            })}
          </ul>
        ) : searchTerm.length > 1 ? (
          <div className="text-center p-4 opacity-60">
             <Icon name="Search" className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-xs text-gray-500">No users found.</p>
          </div>
        ) : (
          <div className="text-center p-4 opacity-60">
             <Icon name="Users" className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-xs text-gray-500">Type to find collaborators.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParticipantManagement;
