import React, { useState } from 'react';
import {
  useGetAdminConversationsQuery,
  useGetAdminConversationMessagesQuery,
  useDeleteAdminMessageMutation,
} from '@/store/services/adminApi';
import { format } from 'date-fns';
import toastService from '@/utils/toastService';
import { FiMessageSquare, FiTrash2, FiX } from 'react-icons/fi';

const ChatDrawer = ({ conversationId, open, onClose, participants }) => {
  const { data, isLoading } = useGetAdminConversationMessagesQuery(
    { id: conversationId, page: 1, limit: 100 },
    { skip: !conversationId }
  );
  const [deleteMessage] = useDeleteAdminMessageMutation();

  const handleDelete = async (messageId) => {
    if (!window.confirm('Are you sure you want to censor this message?')) return;
    try {
      await deleteMessage(messageId).unwrap();
      toastService.success('Message censored');
    } catch (error) {
      toastService.error(error?.data?.message || 'Failed to censor message');
    }
  };

  const messages = data?.data || [];
  const displayMessages = [...messages].reverse();
  const participantNames = participants?.map((p) => p.name).join(', ');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-xl animate-in slide-in-from-right">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-semibold truncate">Audit: {participantNames}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <FiX className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {isLoading ? (
            <div className="text-center text-gray-500">Loading messages...</div>
          ) : displayMessages.length === 0 ? (
            <div className="text-center text-gray-500">No messages found.</div>
          ) : (
            displayMessages.map((msg) => (
              <div key={msg._id} className="flex gap-3 relative group">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600 shrink-0">
                  {msg.sender?.name?.[0] || '?'}
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-sm">{msg.sender?.name}</span>
                    <span className="text-xs text-gray-400">
                      {format(new Date(msg.createdAt), 'MMM d, HH:mm')}
                    </span>
                  </div>
                  <div
                    className={`mt-1 p-2 rounded-lg text-sm inline-block ${
                      msg.content.includes('[This message was removed')
                        ? 'bg-red-50 text-red-600 italic border border-red-100'
                        : 'bg-white border border-gray-200 text-gray-800 shadow-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(msg._id)}
                  className="absolute right-0 top-2 opacity-0 group-hover:opacity-100 text-red-500 hover:bg-red-50 p-1 rounded transition-opacity"
                  title="Censor message"
                >
                  <FiTrash2 />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const ConversationsTab = () => {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetAdminConversationsQuery({ page, limit: 10 });
  const [selectedChat, setSelectedChat] = useState(null);

  if (isLoading) return <div className="p-4">Loading conversations...</div>;

  const conversations = data?.data || [];

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-4 py-3">Participants</th>
              <th className="px-4 py-3">Last Message</th>
              <th className="px-4 py-3">Updated At</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {conversations.length === 0 ? (
              <tr><td colSpan="4" className="text-center py-4">No conversations found</td></tr>
            ) : conversations.map((record) => (
              <tr key={record._id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    {record.participants?.map((p) => (
                      <div key={p._id} className="text-sm text-gray-800">
                        • {p.name} <span className="text-xs text-gray-400">({p.email})</span>
                      </div>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {record.lastMessage ? (
                    <div>
                      <div className="text-xs text-gray-500 font-medium">
                        {record.lastMessage.sender?.name}:
                      </div>
                      <div className="text-sm truncate max-w-[250px] text-gray-700">
                        {record.lastMessage.content}
                      </div>
                    </div>
                  ) : (
                    <span className="text-gray-400 italic">No messages</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {format(new Date(record.updatedAt), 'MMM d, yyyy HH:mm')}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setSelectedChat(record)}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded font-medium text-sm transition-colors"
                  >
                    <FiMessageSquare /> Audit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
        <div>
          Page {page} of {Math.ceil((data?.pagination?.total || 0) / 10) || 1}
        </div>
        <div className="flex gap-2">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="px-3 py-1 bg-gray-100 rounded disabled:opacity-50"
          >
            Prev
          </button>
          <button
            disabled={page >= Math.ceil((data?.pagination?.total || 0) / 10)}
            onClick={() => setPage(page + 1)}
            className="px-3 py-1 bg-gray-100 rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      <ChatDrawer
        conversationId={selectedChat?._id}
        participants={selectedChat?.participants}
        open={!!selectedChat}
        onClose={() => setSelectedChat(null)}
      />
    </div>
  );
};

export default ConversationsTab;
