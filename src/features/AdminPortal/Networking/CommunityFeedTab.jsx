import React, { useState } from 'react';
import {
  useGetAdminCommunityPostsQuery,
  useDeleteAdminCommunityPostMutation,
} from '@/store/services/adminApi';
import { format } from 'date-fns';
import toastService from '@/utils/toastService';
import { FiTrash2 } from 'react-icons/fi';

const CommunityFeedTab = () => {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetAdminCommunityPostsQuery({ page, limit: 10 });
  const [deletePost] = useDeleteAdminCommunityPostMutation();

  const handleDelete = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await deletePost(postId).unwrap();
      toastService.success('Post deleted successfully');
    } catch (error) {
      toastService.error(error?.data?.message || 'Failed to delete post');
    }
  };

  if (isLoading) return <div className="p-4">Loading posts...</div>;

  const posts = data?.data || [];

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Content</th>
              <th className="px-4 py-3">Engagement</th>
              <th className="px-4 py-3">Context</th>
              <th className="px-4 py-3">Created At</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {posts.length === 0 ? (
              <tr><td colSpan="6" className="text-center py-4">No posts found</td></tr>
            ) : posts.map((record) => (
              <tr key={record._id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600 shrink-0">
                      {record.author?.name?.[0] || '?'}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{record.author?.name || 'Unknown'}</div>
                      <div className="text-xs text-gray-500">{record.author?.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="text-sm max-w-[250px] text-gray-800 line-clamp-2">
                    {record.content}
                  </div>
                  {record.images?.length > 0 && (
                    <div className="text-xs text-blue-600 mt-1 font-medium">
                      + {record.images.length} Image(s)
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="text-xs text-gray-600 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span>Likes:</span> <span className="font-medium text-gray-900">{record.likes?.length || 0}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span>Comments:</span> <span className="font-medium text-gray-900">{record.comments?.length || 0}</span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="text-xs">
                    {record.isGlobal ? (
                      <span className="px-2 py-1 bg-purple-50 text-purple-700 rounded-full font-medium">Global</span>
                    ) : (
                      <span className="text-gray-600">Venue: <span className="font-medium text-gray-900">{record.entity?.name || 'Unknown'}</span></span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {format(new Date(record.createdAt), 'MMM d, yyyy HH:mm')}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleDelete(record._id)}
                    className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded transition-colors"
                    title="Delete Post"
                  >
                    <FiTrash2 className="w-4 h-4" />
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
    </div>
  );
};

export default CommunityFeedTab;
