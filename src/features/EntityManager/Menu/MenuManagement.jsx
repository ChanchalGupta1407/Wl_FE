import React, { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { IoEyeOutline } from 'react-icons/io5';
import Loading from '../../../components/Loading';
import { useGetMenuItemsQuery } from '@services/entityManagerApi'; // Import RTK Query hook

const MenuManagement = () => {
  const { data: items, error, isLoading } = useGetMenuItemsQuery(); // Use RTK Query hook
  const [searchQuery, setSearchQuery] = useState('');
  const { open } = useOutletContext();

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const filteredItems =
    items?.filter((item) => item.name?.toLowerCase().includes(searchQuery.toLowerCase())) || [];

  if (isLoading)
    return (
      <div>
        <Loading />
      </div>
    );
  if (error) return <div>Error loading menu items.</div>;

  return (
    <div className="w-full min-h-screen">
      <div className="sticky top-0 z-20 bg-white shadow-xl  border-b-2 border-t-2 border-r-2 border-gray-400">
        <h2 className="text-3xl text-black text-center font-bold  pt-3 mb-4">Menu Management</h2>
        <div
          className={`flex justify-end item-center  ${
            open ? 'px-[4.1vw]' : 'pl-[1.2vw] pr-[2.3vw]'
          } `}
        ></div>
      </div>
      <div
        className={`w-full h-auto  flex flex-wrap  transition-all duration-300 ease-in-out ${
          open ? 'gap-7 px-[3.7vw]' : 'gap-[0.9vw] px-[1.1vw]'
        } pt-7 pb-4 bg-white border-r-2 border-gray-400`}
      >
        {filteredItems.map((p, index) => (
          <div
            key={index}
            className="w-[17.5vw] h-[30vh] pb-3 flex flex-col items-center  rounded-md overflow-hidden shadow-2xl  "
          >
            <div className="w-full h-[70%] mb-2  ">
              <img className="w-[100%] h-[100%] object-cover object-center" src={p.image} alt="" />
            </div>
            <div className="w-full h-[10vh]  flex justify-between px-3 pt-2">
              <div>
                <h1 className="font-bold tracking-tight text-black leading-5 text-xl mb-1">
                  {p.name}
                </h1>
                <h1 className="font-bold tracking-tight leading-5 text-green-700 mb-2">
                  <span className="font-semibold tracking-tight leading-5 text-black">Price:</span>{' '}
                  ${p.price}
                </h1>
                <p className="text-sm text-gray-600">{p.description}</p>
                <p className="text-sm text-gray-600">Category: {p.category}</p>
                <p className="text-sm text-gray-600">
                  {p.isAvailable ? 'Available' : 'Not Available'}
                </p>
              </div>
              <Link
                className=" w-[2vw] h-[2vw] bg-zinc-200 rounded-full text-black text-lg font-bold flex items-center justify-center hover:scale-110"
                to={`/entity-manager/menuItemsDetails/${p._id}`}
              >
                <IoEyeOutline />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MenuManagement;
