import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
import { useVerifyTokenMutation } from "../services/Password/apiVerifyToken";
import { useUpdatePasswordOfUserMutation } from "../services/Password/apiPassword";
import ExpiredToken from "../components/ExpiredToken";

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);
  const token = queryParams.get("token");

  const [formData, setFormData] = useState({
    newPassword: "",
    confirmNewPassword: "",
  });

  const { newPassword, confirmNewPassword } = formData;

  const [verifyToken, { data, error, isLoading }] = useVerifyTokenMutation();
  const [updatePasswordOfUser, { isLoading: isUpdating }] =
    useUpdatePasswordOfUserMutation();

  const [isTokenExpired, setIsTokenExpired] = useState(false);

  useEffect(() => {
    if (token) {
      verifyToken(token);
    }
  }, [token, verifyToken]);

  useEffect(() => {
    if (error) {
      const errorMessage = error?.data?.message || "Invalid or expired token.";
      toast.error(errorMessage, {
        position: "top-center",
        autoClose: 5000,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });

      if (errorMessage.includes("expired token")) {
        setIsTokenExpired(true);
      }
    }
  }, [error]);

  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmNewPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (data && data.success) {
      try {
        const response = await updatePasswordOfUser({
          newPassword,
          userId: data.userId,
        }).unwrap();

        if (response?.success) {
          toast.success("Password reset successfully.");
          navigate("/signin");
        } else {
          toast.error(response?.message || "Failed to reset password.");
        }
      } catch (err) {
        console.error(err);
        toast.error(err?.data?.message || "Failed to reset password.");
      }
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isTokenExpired) {
    return <ExpiredToken />; // Render ExpiredToken component
  }

  if (data && data.success) {
    return (
      <div className="relative flex items-center justify-center min-h-screen">
        <div className="sidebar-background absolute inset-0 bg-cover bg-center blur-sm"></div>
        <div className="relative bg-white bg-opacity-90 backdrop-blur-md p-10 rounded-lg shadow-lg w-full max-w-md border-2 border-teal-600 hover:border-teal-400 hover:shadow-black hover:shadow-2xl">
          <h2 className="text-3xl font-bold text-center mb-6">
            Reset Password
          </h2>
          <form onSubmit={onSubmit} className="space-y-6">
            <div>
              <label htmlFor="newPassword" className="block text-m font-bold">
                New Password
              </label>
              <input
                type="password"
                placeholder="New Password"
                name="newPassword"
                value={newPassword}
                onChange={onChange}
                className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label
                htmlFor="confirmNewPassword"
                className="block text-m font-bold"
              >
                Confirm New Password
              </label>
              <input
                type="password"
                placeholder="Confirm New Password"
                name="confirmNewPassword"
                value={confirmNewPassword}
                onChange={onChange}
                className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isUpdating}
              className={`w-full text-white py-2 rounded-lg text-lg font-semibold transition duration-200 ${
                isUpdating
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-teal-600 hover:bg-teal-700"
              }`}
            >
              {isUpdating ? "Updating..." : "Reset Password"}
            </button>
          </form>
        </div>
        <ToastContainer />
      </div>
    );
  }

  return null;
};

export default ResetPassword;
