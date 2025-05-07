import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useLoginMutation } from "../services/Entity Manager/auth/authApiSlice";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion } from "framer-motion";
import { SiSimplelogin } from "react-icons/si";
import {
  loginPending,
  loginFulfilled,
  loginRejected,
  resetState as authResetState,
  loadAuthFromStorage,
} from "../services/Entity Manager/auth/authSlice";
import AuthLayout from "../components/AuthLayout";
import { FaArrowLeft } from "react-icons/fa6";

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
    // <div className="min-h-screen w-full flex items-center justify-center p-4 bg-img">
    <AuthLayout
      title="Sign In"
      subtitle="Enter your credentials to access your account"
    >
      {/* Blurred Background Image */}
      {/* <div className=" bg-img"> */}

      {/* Form Container */}

      <form onSubmit={onSubmit} className="space-y-6 ">
        <motion.div className="animate-fade-in">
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
        </motion.div>
        <motion.div className="animate-fade-in-delay-1">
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
        </motion.div>
        <div className="flex justify-end">
          <button
            type="button"
            className="text-color font-semibold text-end hover:underline"
            onClick={onHandleClick}
          >
            Forgot Password?
          </button>
        </div>
        <button
          type="submit"
          className="button w-full text-white py-2 bg-teal-600 hover:bg-teal-700 rounded-lg text-lg font-semibold transition-transform duration-300 ease-in-out"
          disabled={isLoading} // Disable if loading
        >
          {isLoading ? "Signing In.." : "Sign In"}
        </button>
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
      {/* <div className="flex justify-center mt-6">
        <div
          className=" text-color text-m font-semibold  hover:underline cursor-pointer "
          onClick={handleClick}
        >
          Go To Home
        </div>
      </div> */}
      <div className="flex items-center my-8">
        <div className="flex-grow border-t border-gray-200"></div>
        <span className="px-4 text-sm text-gray-500">Or continue with</span>
        <div className="flex-grow border-t border-gray-200"></div>
      </div>

      <div className="flex justify-center items-center w-full">
        <button
          type="button"
          className="flex justify-center gap-2 items-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
          onClick={() => navigate("/otp-login")}
        >
          <SiSimplelogin className="w-12 h-12" /> <span>OTP LOGIN</span>
        </button>
      </div>
    
      <ToastContainer />
      {/* </div> */}
    </AuthLayout>
    // </div>
  );
};

export default SignIn;
