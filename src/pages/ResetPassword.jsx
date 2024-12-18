import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ResetPageUi from "../components/ResetPageUi";

const ResetPassword = () => {
  const [formData, setFormData] = useState({
    newPassword: "",
    confirmNewPassword: "",
  });

  const navigate = useNavigate();

  const { newPassword, confirmNewPassword } = formData;

  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = (e) => {
    e.preventDefault();

    if (newPassword !== confirmNewPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    toast.success("Password reset successfully. You can now sign in.");
    navigate("/resetPageui");
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen">
      <div className="sidebar-background absolute inset-0 bg-cover bg-center blur-sm"></div>

      <div className="relative bg-white bg-opacity-90 backdrop-blur-md p-10 rounded-lg shadow-lg w-full max-w-md border-2 border-teal-600 hover:border-teal-400 hover:shadow-black hover:shadow-2xl">
        <h2 className="text-3xl font-bold text-center mb-6">Reset Password</h2>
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
            disabled={
              !newPassword ||
              !confirmNewPassword ||
              newPassword !== confirmNewPassword
            }
            className={`button w-full text-white py-2 rounded-lg text-lg font-semibold transition duration-200 ${
              newPassword &&
              confirmNewPassword &&
              newPassword === confirmNewPassword
                ? "button cursor-pointer"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            Reset Password
          </button>
          <div>
            <ResetPageUi />
          </div>
        </form>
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

export default ResetPassword;
