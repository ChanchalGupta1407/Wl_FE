import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaBackward } from 'react-icons/fa';
import EditMenuItem from './EditMenuItem';
import Loading from '../../../components/Loading';
import toastService from '../../../utils/toastService';
import { useGetMenuItemByIdQuery, useDeleteMenuItemMutation } from '@services/entityManagerApi'; // Import RTK Query hooks

function MenuItemsDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const { data: product, error, isLoading, refetch } = useGetMenuItemByIdQuery(id); // Use RTK Query hook
  const [deleteMenuItem] = useDeleteMenuItemMutation(); // Initialize the mutation hook

  useEffect(() => {
    if (error) {
      console.error('Error fetching the product:', error);
      toast.error('Failed to fetch product details');
    }
  }, [error]);

  const handleProductDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteMenuItem(productId).unwrap(); // Call the mutation
        toastService.success('Item deleted successfully');
        navigate(-1);
      } catch (err) {
        console.error(err);
        toastService.error('Failed to delete item');
      }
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
    <div className="pt-5 bg-gray-100">
      <button
        onClick={() => navigate(-1)}
        className="background white-text text-lg font-semibold ml-10 py-1 px-3 rounded-md shadow hover:bg-red-700 transition"
      >
        <FaBackward className="inline-block mr-2" /> Back
      </button>
      <div className="flex  p-10 pt-5 gap-8">
        <div className="w-1/2 bg-white p-8 rounded-lg shadow-2xl h-[83vh]">
          <h1 className="text-2xl font-bold text-gray-800 mb-6 ">ITEM DETAILS</h1>
          <div className="w-full mb-4">
            <img
              className="w-full h-[45vh] object-cover shadow-md"
              src={product.imageUrl}
              alt={product.itemTitle}
            />
          </div>
          <h2 className="text-xl font-semibold text-gray-600 mb-4">
            <span className="font-bold text-black text-2xl text-m mr-1">Item Name:</span>
            {product.itemTitle}
          </h2>
          <p className="text-xl text-green-700 font-bold mb-4">
            <span className="font-bold text-black text-2xl mr-1">Price:</span>${product.price}
          </p>
          <button
            onClick={() => handleProductDelete(product._id)}
            className="background white-text text-lg font-semibold py-[5px] px-3 rounded-lg shadow hover:bg-red-700 transition"
          >
            Delete Item
          </button>
        </div>
        <EditMenuItem onEditComplete={handleEditComplete} />
      </div>
    </div>
  );
}

export default MenuItemsDetails;
