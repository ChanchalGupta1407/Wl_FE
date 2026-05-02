import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
// import { getIconUrl } from '@deotech-solutions/icon-library';
import AddEditMenuModal from './AddEditMenuModal';
import Loading from '../../../components/Loading';
import toastService from '../../../utils/toastService';
import { useGetMenuItemByIdQuery, useDeleteMenuItemMutation } from '@services/entityManagerApi'; // Import RTK Query hooks
import ConfirmationModal from '../../../components/ConfirmationModal';
import DashboardHeader from '../../../components/DashboardHeader';
import { getIconModule } from '../../../utils/iconLoader';
import { MdAutoFixHigh } from 'react-icons/md';

function MenuItemsDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const { data: product, error, isLoading, refetch } = useGetMenuItemByIdQuery(id); // Use RTK Query hook
  const [deleteMenuItem] = useDeleteMenuItemMutation(); // Initialize the mutation hook
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fallback icons loaded dynamically
  const [restaurantIcon, setRestaurantIcon] = useState('');
  const [backwardIcon, setBackwardIcon] = useState('');
  const [editIcon, setEditIcon] = useState('');

  useEffect(() => {
    let mounted = true;
    const loadIcons = async () => {
      try {
        const loadIcon = async (iconName, setter) => {
          const url = await getIconModule(iconName);
          if (mounted && url) setter(url);
        };

        await loadIcon('Restaurant', setRestaurantIcon);
        await loadIcon('Backward', setBackwardIcon);
        await loadIcon('Edit', setEditIcon);
      } catch (e) {
         console.warn("Failed to load generic icons:", e);
      }
    };
    loadIcons();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (error) {
      console.error('Error fetching the product:', error);
      toastService.error('Failed to fetch product details');
    }
  }, [error]);

  const handleProductDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteMenuItem(id).unwrap(); // Call the mutation
      toastService.success('Item deleted successfully');
      navigate(-1);
    } catch (err) {
      console.error(err);
      toastService.error('Failed to delete item');
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  const handleEditComplete = () => {
    refetch(); // Trigger a re-fetch of the product details
  };

  if (isLoading)
    return (
      <div>
        <Loading />
      </div>
    );
  if (!product) return <div>Product not found.</div>;

  return (
    <>
      <DashboardHeader title="Item Details" />
      <div className="w-full min-h-screen bg-gray-100 p-3 lg:p-6">
        <div className="max-w-[1400px] mx-auto mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-6 py-2.5 bg-white/60 backdrop-blur-md text-gray-700 font-bold rounded-xl shadow-sm border border-white/60 hover:bg-white/80 transition-all hover:-translate-x-1"
          >
            <img src={backwardIcon} alt="" className="w-4 h-4 object-contain" /> Back to
            Menu
          </button>
        </div>
        <div className="max-w-[1400px] mx-auto px-10 flex flex-col xl:flex-row gap-8">
          <div className="w-full xl:w-1/2 bg-white/70 backdrop-blur-xl p-8 rounded-[40px] shadow-2xl border border-white/60 flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-xs font-bold tracking-[0.2em] uppercase text-[#20B08E] bg-[#20B08E]/10 px-4 py-2 rounded-full">
                Item Details
              </h1>
              <span
                className={`px-4 py-1.5 text-xs font-bold tracking-widest uppercase rounded-full backdrop-blur-md border ${
                  product.isAvailable
                    ? 'bg-green-100/80 text-green-700 border-green-200/50'
                    : 'bg-red-100/80 text-red-700 border-red-200/50'
                }`}
              >
                {product.isAvailable ? 'Active' : 'Unavailable'}
              </span>
            </div>

            <div className="w-full mb-8 group relative rounded-[32px] overflow-hidden shadow-2xl aspect-video bg-slate-100">
              {product.image ? (
                <img
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  src={product.image}
                  alt={product.name}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <img
                    src={restaurantIcon}
                    alt=""
                    className="w-16 h-16 object-contain opacity-20"
                  />
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/60 to-transparent">
                <h2 className="text-white text-3xl font-bold">{product.name}</h2>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="p-4 bg-white/40 rounded-2xl border border-white/60">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
                  Pricing
                </p>
                <p className="text-3xl font-bold text-[#20B08E]">₹{product.price}</p>
              </div>
              <div className="p-4 bg-white/40 rounded-2xl border border-white/60">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
                  Category
                </p>
                <p className="text-lg font-bold text-slate-700 line-clamp-1">
                  {product.buyingCategory || 'N/A'}
                </p>
              </div>
            </div>

            <div className="flex-1 space-y-4 mb-8">
              <div className="p-5 bg-white/40 rounded-3xl border border-white/60 min-h-[120px]">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
                  Description
                </p>
                <p className="text-slate-600 leading-relaxed italic">
                  {product.description || 'No description available for this item.'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="w-full py-4 text-white font-bold tracking-widest uppercase bg-gradient-to-r from-red-500 to-red-600 rounded-2xl shadow-lg shadow-red-500/20 hover:shadow-red-500/40 hover:-translate-y-1 transition-all"
            >
              Permanently Remove Item
            </button>
          </div>
          <div className="w-full xl:w-1/2 flex flex-col gap-6">
            {product.customizations?.length > 0 && (
              <div className="bg-white/70 backdrop-blur-xl p-8 rounded-[40px] shadow-2xl border border-white/60 h-fit">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-500 flex items-center justify-center text-xl shadow-inner">
                    <MdAutoFixHigh size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 tracking-tight">
                      Customization Groups
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      {product.customizations.length} groups configured
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  {product.customizations.map((group, idx) => (
                    <div key={idx} className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-slate-700">{group.name}</h4>
                        {group.isRequired && (
                          <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold uppercase">
                            Required
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {group.options.map((opt, oidx) => (
                          <div
                            key={oidx}
                            className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-xs flex items-center gap-2"
                          >
                            <span className="text-slate-600">{opt.label}</span>
                            {opt.extraPrice > 0 && (
                              <span className="font-bold text-teal-600">+₹{opt.extraPrice}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white/70 backdrop-blur-xl p-8 rounded-[40px] shadow-2xl border border-white/60 h-fit">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center text-xl shadow-inner">
                  <img src={editIcon} alt="" className="w-6 h-6 object-contain" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800 tracking-tight">
                    Modify Offering
                  </h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Update price, description, or options
                  </p>
                </div>
              </div>
              <p className="text-sm text-slate-500 mb-8 leading-relaxed">
                Need to make adjustments to this item? Click the button below to open the secure
                edit interface. Changes will reflect across all platforms instantly.
              </p>
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="w-full py-4 bg-[#0d9488] text-white font-bold tracking-widest uppercase rounded-2xl border-2 border-[#0d9488] hover:border-[#0f766e] hover:bg-[#0f766e] transition-all shadow-sm hover:shadow-[#0d9488]/20"
              >
                Open Edit Modal
              </button>
            </div>

            {/* Quick Stats or Info could go here */}
            <div className="bg-[#0d9488] p-8 rounded-[40px] shadow-2xl text-white relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] mb-2 opacity-80">
                  Management Insight
                </p>
                <h4 className="text-2xl font-bold mb-4">Ecosystem Synchronization</h4>
                <p className="text-sm font-medium leading-relaxed opacity-90">
                  Updates to price or availability are propagated in real-time to the working
                  professional portals and billing modules.
                </p>
              </div>
              <img
                src={restaurantIcon}
                alt=""
                className="absolute -bottom-4 -right-4 w-32 h-32 opacity-10 object-contain group-hover:scale-110 group-hover:rotate-12 transition-transform duration-700"
              />
            </div>
          </div>
        </div>

        {isDeleteModalOpen && (
          <ConfirmationModal
            isOpen={isDeleteModalOpen}
            onClose={() => setIsDeleteModalOpen(false)}
            onConfirm={handleProductDelete}
            text={`Are you sure you want to remove "${product.name}"? This cannot be undone.`}
            confirmText={isDeleting ? 'Removing...' : 'Remove'}
            disableConfirm={isDeleting}
          />
        )}

        <AddEditMenuModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            handleEditComplete();
          }}
          item={product}
        />
      </div>
    </>
  );
}

export default MenuItemsDetails;
