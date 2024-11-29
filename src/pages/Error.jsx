import React from "react";

const ErrorPage = ({ error, resetErrorBoundary }) => {
  // const navigate = useNavigate();
  // const handleClick = () => {
  //   navigate("/");
  // };
  return (
    <div className="flex flex-col bg-white h-screen w-screen items-center justify-center mb-4">
      <div>
        <img
          src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/error404.jpg"
          className="h-[500px] "
        />
      </div>
      <span className="hidden">{error.message}</span>
      <div >
        <button
          className="relative inline-flex items-center justify-center p-0.5 mb-2 me-2  mt-4 overflow-hidden text-sm font-medium text-gray-900 rounded-lg group bg-gradient-to-br from-green-400 to-blue-600 group-hover:from-green-400 group-hover:to-blue-600 hover:text-white dark:text-white focus:ring-4 focus:outline-none focus:ring-green-200 dark:focus:ring-green-800"
          onClick={resetErrorBoundary}
        >
          <span className="relative px-5 py-2.5 transition-all ease-in duration-75 bg-white dark:bg-gray-900 rounded-md group-hover:bg-opacity-0">
            GO TO Home
          </span>
        </button>
      </div>
    </div>
  );
};

export default ErrorPage;
