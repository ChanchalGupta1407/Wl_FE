

import { useEffect } from "react";
import { TableDemo } from "../features/Restaurant Manager/Tables/MyTables";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";


const Tables = () => {
  const restaurantStoreData = useSelector((store) => store.restaurantData.user);
  const navigate = useNavigate();

  useEffect(() => {
    if (!restaurantStoreData || !window.localStorage.getItem("token")) {
      navigate("/error"); // Redirect to home page if user is not signed in
    }
  }, [restaurantStoreData, navigate]);

  return (
    <div className="w-full h-full min-h-screen bg-gray-100 ">
      <div className="sticky top-0 z-20 bg-white shadow-xl border-b-1s border-t-2 border-r-2 pb-4 ">
        <h2 className="text-3xl  text-black text-center font-bold pt-3 mb-4">
          Table Management
        </h2>
      </div>
      <div className="flex justify-center bg-gray-100 ">
        <div className=" mt-14 bg-white p-10 rounded-lg">
          <TableDemo />
        </div>
      </div>
    </div>
  );
};

export default Tables;
