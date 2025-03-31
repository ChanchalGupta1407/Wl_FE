import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useLoginMutation } from "../services/Entity Manager/auth/authApiSlice";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  loginPending,
  loginFulfilled,
  loginRejected,
  resetState as authResetState,
  loadAuthFromStorage,
} from "../services/Entity Manager/auth/authSlice";

const SignIn = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const role = useSelector((store) => store?.auth?.user?.role);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [login] = useLoginMutation();
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = () => {
    const role = window.localStorage.getItem("role") || "";
    if (role === "referral_partner") {
      navigate("/referralPartnerHome");
    } else if (role === "entity_manager") {
      navigate("/");
    } else {
      navigate("/");
    }
  };

  const onHandleClick = () => {
    navigate("/forgotPassword");
  };

  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); // Set loading state to true
    dispatch(loginPending());
    try {
      const loginFormData = await login(formData);
      const result = loginFormData.data;
      dispatch(loginFulfilled(result));
      window.localStorage.setItem(
        "access_token",
        result?.accessToken?.replace('"', "")
      );
      window.localStorage.setItem("refresh_token", result?.refreshToken);
      toast.success("Sign in successfully");

      if (result?.user?.role === "admin") {
        navigate("/admin");
      } else if (result?.user?.role === "entity_manager") {
        if (result?.user?.isNewUser) {
          navigate("/entity_manager/profile");
        } else {
          navigate("/entity_manager");
        }
      } else if (result?.user?.role === "referral_partner") {
        navigate("/referral_partner");
      } else {
        toast.error("Invalid role");
      }
    } catch (err) {
      console.error("Login error:", err); // Log the error for debugging
      dispatch(loginRejected(err));
      toast.error("Login failed");
    } finally {
      setIsLoading(false); // Set loading state to false
    }
  };

  useEffect(() => {
    dispatch(loadAuthFromStorage());
  }, [dispatch]);

  useEffect(() => {
    if (window.localStorage.getItem("auth")) {
      if (role === "entity_manager") {
        navigate("/entity_manager");
      } else if (role === "referral_partner") {
        navigate("/referral_partner/dashboard");
      } else if (role === "admin") {
        navigate("/admin/dashboard");
      }
    }
  }, []);

  return (
    <div className="relative flex items-center justify-center min-h-screen">
      {/* Blurred Background Image */}
      <div className="sidebar-background absolute inset-0 bg-cover bg-center blur-sm"></div>

      {/* Form Container */}
      <div className="relative bg-white bg-opacity-90 backdrop-blur-md p-10 rounded-lg shadow-lg w-full max-w-md border-2 border-teal-600 hover:border-teal-400 hover:shadow-black hover:shadow-2xl ">
        <h2 className="text-3xl font-bold text-center mb-6">Sign In</h2>
        <form onSubmit={onSubmit} className="space-y-6 ">
          <div>
            <label htmlFor="email" className="block text-m font-bold">
              Email
            </label>
            <input
              type="email"
              placeholder="Email"
              name="email"
              value={formData.email}
              onChange={onChange}
              className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-m font-bold">
              Password
            </label>
            <input
              type="password"
              placeholder="Password"
              name="password"
              value={formData.password}
              onChange={onChange}
              className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              required
            />
          </div>
          <button
            type="submit"
            className="button w-full text-white py-2 rounded-lg text-lg font-semibold transition duration-200"
            disabled={isLoading} // Disable if loading
          >
            {isLoading ? "Signing In.." : "Sign In"}
          </button>
          <div className="flex justify-center">
            <button
              type="button"
              className="text-color font-semibold text-center mt-4 hover:underline"
              onClick={onHandleClick}
            >
              Forgot Password?
            </button>
          </div>
        </form>
        <p className="mt-6 text-center text-m font-semibold">
          Don't have an account?{" "}
          <span
            className="text-color hover:underline cursor-pointer "
            onClick={() => navigate("/register")}
          >
            Sign Up
          </span>
        </p>
        <div className="flex justify-center mt-6">
          <div
            className=" text-color text-m font-semibold  hover:underline cursor-pointer "
            onClick={handleClick}
          >
            Go To Home
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default SignIn;
