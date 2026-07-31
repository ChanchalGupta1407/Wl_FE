import React from 'react';
import { useGetWishlistQuery } from '../../store/services/userApi';
import { useGetPublicPromoCodesQuery } from '../../store/services/promoCodeApi';
import WorkspaceList from './WorkspaceList';
import DashboardHeader from '../../components/DashboardHeader';
import Icon from '../../components/Icon/Icon';
import WorkspaceSkeleton from '../../components/skeletons/WorkspaceSkeleton';

const Wishlist = () => {
  const { data: wishlist = [], isLoading, isError, refetch } = useGetWishlistQuery();
  const { data: allPromoCodesData } = useGetPublicPromoCodesQuery();
  const allPromoCodes = allPromoCodesData?.data || [];

  return (
    <>
      <div className="w-full">

        {isLoading ? (
          <div className="max-w-7xl mx-auto px-4 py-2 mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {Array.from({ length: 3 }).map((_, i) => (
                <WorkspaceSkeleton key={i} />
              ))}
            </div>
          </div>
        ) : isError ? (
          <div className="text-center py-16">
            <p className="text-red-500 mb-4">Error loading favorites.</p>
            <button onClick={refetch} className="px-4 py-2 bg-teal-600 text-white rounded-lg">Retry</button>
          </div>
        ) : wishlist.length === 0 ? (
          <div className="text-center py-16">
            <Icon name="Heart" className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <div className="text-gray-700 text-lg font-semibold mb-1">No Favorites Yet</div>
            <p className="text-gray-500 text-sm max-w-md mx-auto leading-relaxed">
              Explore workspaces and tap the heart icon to save them here for quick access later.
            </p>
          </div>
        ) : (
          <WorkspaceList 
            filteredWorkspaces={wishlist}
            entitiesData={{ data: wishlist, pagination: { total: wishlist.length } }}
            page={1}
            itemPerPage={wishlist.length}
            setPage={() => {}}
            allPromoCodes={allPromoCodes}
            infiniteScroll={true}
          />
        )}
      </div>
    </>
  );
};

export default Wishlist;
