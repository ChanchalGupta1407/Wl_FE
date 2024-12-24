import { useEffect } from "react";
import { TableDemo } from "../features/Restaurant Manager/Tables/MyTables";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "../components/Header";

const Tables = () => {
  const restaurantStoreData = useSelector((store) => store.restaurantData.user);
  const navigate = useNavigate();

  useEffect(() => {
    if (!restaurantStoreData || !window.localStorage.getItem("auth")) {
      navigate("/error"); // Redirect to home page if user is not signed in
    }
  }, [restaurantStoreData, navigate]);

  return (
    <div className="w-full h-full min-h-screen bg-gray-100 ">
      <div>
        <Header
          title="Table Management"
          zIndex={20}
          className="shadow-xl border-b-1s border-t-2 border-r-2"
        />
      </div>
      <div className="">
        <div className="">
          <TableDemo />
        </div>
      </div>
    </div>
  );
};

export default Tables;
