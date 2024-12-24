import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { useForgetPasswordMutation } from "../services/Password/apiForgetPassowrd";
import EmailPage from "../components/EmailPage";
import "react-toastify/dist/ReactToastify.css";
import { useSelector } from "react-redux";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isValidEmail, setIsValidEmail] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [resetLinkSent, setResetLinkSent] = useState(false);
  const [forgetPassword, { isLoading }] = useForgetPasswordMutation();
  const navigate = useNavigate();

  const role = useSelector((store) => store?.auth?.user?.role);

  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const handleEmailChange = (e) => {
    const inputEmail = e.target.value;
    setEmail(inputEmail);
    setIsValidEmail(validateEmail(inputEmail));
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (isValidEmail) {
      setIsSubmitted(true);
    } else {
      toast.error("Please enter a valid email address.");
    }
  };

  const handleSendResetLink = async (e) => {
    e.preventDefault();

    try {
      await forgetPassword(email).unwrap();
      toast.success("Password reset link has been sent to your email.");
      setResetLinkSent(true);
    } catch (error) {
      toast.error(error?.data?.message || "Failed to send reset link.");
    }
  };


  useEffect(() => {
    if (window.localStorage.getItem("auth")) {
      if (role === "restaurant_manager") {
        navigate("/restaurant_manager");
      } else if (role === "referral_partner") {
        navigate("/referral_partner/dashboard");
      } else if (role === "admin") {
        navigate("/admin/dashboard");
      }
    }
  }, []);

  if (resetLinkSent) {
    return <EmailPage />;
  }

  return (
    <div className="relative flex items-center justify-center min-h-screen">
      <div className="sidebar-background absolute inset-0 bg-cover bg-center blur-sm"></div>

      <div className="relative bg-white bg-opacity-90 backdrop-blur-md p-10 rounded-lg shadow-lg w-full max-w-md border-2 border-teal-600 hover:border-teal-400 hover:shadow-black hover:shadow-2xl">
        <h2 className="text-3xl font-bold text-center mb-6">
          {isSubmitted ? "Confirm Your Email" : "Forgot Password"}
        </h2>

        {!isSubmitted ? (
          <form onSubmit={handleEmailSubmit} className="space-y-6">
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
              className={`w-full text-white py-2 rounded-lg text-lg font-semibold transition duration-200 ${isValidEmail
                ? "button cursor-pointer"
                : "bg-gray-400 cursor-not-allowed"
                }`}
            >
              Next
            </button>
          </form>
        ) : (
          <form onSubmit={handleSendResetLink} className="space-y-6">
            <p className="text-gray-600 text-center">
              Sending reset link to <span className="font-bold">{email}</span>
            </p>
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full text-white py-2 rounded-lg text-lg font-semibold transition duration-200 ${!isLoading
                ? "button cursor-pointer"
                : "bg-gray-400 cursor-not-allowed"
                }`}
            >
              {isLoading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        <p
          className="text-color mt-6 text-center text-m font-semibold hover:underline cursor-pointer"
          onClick={() => navigate("/signin")}
        >
          Back to Sign In
        </p>
      </div>
      <ToastContainer />
    </div>
  );
};

export default ForgotPassword;
