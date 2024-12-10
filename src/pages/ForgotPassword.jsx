// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const ForgotPassword = () => {
//   const [email, setEmail] = useState("");
//   const navigate = useNavigate();

//   const handleClick = () => {
//     navigate("/resetPassword");
//   };

//   const onSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       if (!email) {
//         throw new Error("Email is required.");
//       }

//       toast.success("Password reset link has been sent to your email.");
//       navigate("/signin");
//     } catch (error) {
//       toast.error(error.message || "Failed to send password reset link.");
//     }
//   };

//   return (
//     <div className="relative flex items-center justify-center min-h-screen">
//       <div className="sidebar-background absolute inset-0 bg-cover bg-center blur-sm"></div>

//       <div className="relative bg-white bg-opacity-90 backdrop-blur-md p-10 rounded-lg shadow-lg w-full max-w-md border-2 border-teal-600 hover:border-teal-400 hover:shadow-black hover:shadow-2xl">
//         <h2 className="text-3xl font-bold text-center mb-6">Forgot Password</h2>
//         <form onSubmit={onSubmit} className="space-y-6">
//           <div>
//             <label htmlFor="email" className="block text-m font-bold">
//               Email
//             </label>
//             <input
//               type="email"
//               placeholder="Enter your email"
//               name="email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
//               required
//             />
//           </div>
//           <button
//             type="submit"
//             disabled={!email}
//             className={`button w-full text-white py-2 rounded-lg text-lg font-semibold transition duration-200 ${
//               email
//                 ? "bg-teal-600 hover:bg-teal-500 cursor-pointer"
//                 : "bg-gray-400 cursor-not-allowed"
//             }`}
//             onClick={handleClick}
//           >
//             Send Reset Link
//           </button>
//         </form>

//         <p
//           className="text-color mt-6 text-center text-m font-semibold hover:underline cursor-pointer"
//           onClick={() => navigate("/signin")}
//         >
//           Back to Sign In
//         </p>
//       </div>
//     </div>
//   );
// };

// export default ForgotPassword;

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isValidEmail, setIsValidEmail] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const handleClick = () => {
    navigate("/resetPassword");
  };

  const handleEmailChange = (e) => {
    const inputEmail = e.target.value;
    setEmail(inputEmail);
    setIsValidEmail(validateEmail(inputEmail));
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    try {
      if (!email) {
        throw new Error("Email is required.");
      }

      toast.success("Password reset link has been sent to your email.");
      navigate("/signin");
    } catch (error) {
      toast.error(error.message || "Failed to send password reset link.");
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen">
      <div className="sidebar-background absolute inset-0 bg-cover bg-center blur-sm"></div>

      <div className="relative bg-white bg-opacity-90 backdrop-blur-md p-10 rounded-lg shadow-lg w-full max-w-md border-2 border-teal-600 hover:border-teal-400 hover:shadow-black hover:shadow-2xl">
        <h2 className="text-3xl font-bold text-center mb-6">Forgot Password</h2>
        <form onSubmit={onSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-m font-bold">
              Email
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              name="email"
              value={email}
              onChange={handleEmailChange}
              className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              required
            />
          </div>
          <button
            type="submit"
            disabled={!isValidEmail}
            className={`button w-full text-white py-2 rounded-lg text-lg font-semibold transition duration-200 ${
              isValidEmail
                ? "bg-teal-600 hover:bg-teal-500 cursor-pointer"
                : "bg-gray-400 cursor-not-allowed"
            }`}
            onClick={handleClick}
          >
            Send Reset Link
          </button>
        </form>

        <p
          className="text-color mt-6 text-center text-m font-semibold hover:underline cursor-pointer"
          onClick={() => navigate("/signin")}
        >
          Back to Sign In
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
