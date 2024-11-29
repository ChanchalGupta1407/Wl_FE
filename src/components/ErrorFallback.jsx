
function ErrorFallback({ error, resetErrorBoundary }) {
  
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300 p-8">
        <div className="bg-white shadow-lg rounded-lg p-8 text-center max-w-lg w-full">
          <div className="flex flex-col items-center">
            <svg
              className="w-16 h-16 text-red-500 mb-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 16h-1v-4h-1m0-4h.01M12 9v2m1-2a9 9 0 110 12 9 9 0 010-12zm0 2a7 7 0 100 10 7 7 0 000-10z"
              />
            </svg>
            <h1 className="text-xl font-bold text-gray-700 mb-2">
              Oops! Something went wrong 🧐
            </h1>
            <p className="text-gray-500 mb-6">{error.message || "An unexpected error occurred."}</p>
            <button
              onClick={resetErrorBoundary}
              className="px-6 py-2 text-white button rounded-md hover:bg-red-600 transition duration-300"
            >
              Go to Home
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  export default ErrorFallback;
  