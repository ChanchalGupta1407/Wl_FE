import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toastService from '../../../utils/toastService';
import Loading from '../../../components/Loading';
import { useGetMenuItemByIdQuery, useEditMenuItemMutation } from '@services/entityManagerApi'; // Import RTK Query hooks

function EditMenuItem({ onEditComplete }) {
  const { id } = useParams();
  const { data: fetchedProduct, isLoading, error } = useGetMenuItemByIdQuery(id); // Use RTK Query hook
  const [editMenuItem] = useEditMenuItemMutation(); // Initialize the mutation hook

  const [product, setProduct] = useState({
    imageUrl: '',
    itemTitle: '',
    price: '',
  });

  useEffect(() => {
    if (fetchedProduct) {
      setProduct(fetchedProduct);
    }
    if (error) {
      console.error('Error fetching the product:', error);
      toast.error('Failed to fetch product details for editing');
    }
  }, [fetchedProduct, error]);

  const handleChange = (e) => {
    setProduct({ ...product, [e.target.name]: e.target.value });
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      await editMenuItem({ id, ...product }).unwrap(); // Call the mutation
      toastService.success('Product edited successfully');
      if (onEditComplete) onEditComplete();
    } catch (err) {
      console.error('Error editing the product:', err);
      toast.error('Failed to edit product');
    }
  };

  if (isLoading)
    return (
      <div>
        <Loading />
      </div>
    );
  if (error) return <div>Error loading product for edit.</div>;

  return (
    <div className="bg-white p-10  rounded-lg shadow-2xl w-1/2">
      <h1 className="text-2xl font-bold  text-gray-800 mb-16">EDIT MENU ITEM</h1>
      <form onSubmit={handleEdit} className="space-y-6">
        <div>
          <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700">
            Image URL
          </label>
          <input
            type="url"
            placeholder="Image link"
            name="imageUrl"
            value={product.imageUrl}
            onChange={handleChange}
            className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-[#20B08E] focus:border-transparent"
            required
          />
        </div>
        <div>
          <label htmlFor="itemTitle" className="block text-sm font-medium text-gray-700">
            Title
          </label>
          <input
            type="text"
            placeholder="Title"
            name="itemTitle"
            value={product.itemTitle}
            onChange={handleChange}
            className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-[#20B08E] focus:border-transparent"
            required
          />
        </div>
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-700">
            Price
          </label>
          <input
            type="number"
            placeholder="Price"
            name="price"
            value={product.price}
            onChange={handleChange}
            className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full background white-text py-2 rounded-lg text-lg font-semibold hover:bg-red-700 transition duration-200"
        >
          Edit Item
        </button>
      </form>
    </div>
  );
}

export default EditMenuItem;
