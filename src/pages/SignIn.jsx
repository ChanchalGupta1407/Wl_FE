import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useLoginMutation } from "../services/Entity Manager/auth/authApiSlice";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion } from "framer-motion";
import { SiSimplelogin } from "react-icons/si";
import { TbDeviceMobileMessage } from "react-icons/tb";
import { HiOutlineMail } from "react-icons/hi";
import { FaArrowLeft } from "react-icons/fa6";
import { RiLockPasswordLine } from "react-icons/ri";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import {
  loginPending,
  loginFulfilled,
  loginRejected,
  resetState as authResetState,
  loadAuthFromStorage,
} from "../services/Entity Manager/auth/authSlice";
import AuthLayout from "../components/AuthLayout";

const SignIn = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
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
      const responseAction = await login(formData);

      if (responseAction.data) {
        if (responseAction.data.success === true) {
          dispatch(loginFulfilled(responseAction.data));
          window.localStorage.setItem(
            "access_token",
            responseAction.data?.accessToken?.replace('"', "")
          );
          window.localStorage.setItem("refresh_token", responseAction.data?.refreshToken);
          toast.success("Sign in successfully");

          if (responseAction.data?.user?.role === "admin") {
            navigate("/admin");
          } else if (responseAction.data?.user?.role === "entity_manager") {
            if (responseAction.data?.user?.isNewUser) {
              navigate("/entity_manager/profile");
            } else {
              navigate("/entity_manager");
            }
          } else if (responseAction.data?.user?.role === "referral_partner") {
            navigate("/referral_partner");
          } else {
            toast.error("Login successful, but role is invalid or not recognized.");
          }
        } else {
          const errorMessage = responseAction.data.message || "Login failed. Please check your credentials.";
          console.error("Login failed (API success:false):", responseAction.data);
          dispatch(loginRejected({ data: responseAction.data }));
          toast.error(errorMessage);
        }
      } else if (responseAction.error) {
        const errorData = responseAction.error.data;
        const errorMessage = errorData?.message || "Login failed. Please try again.";
        console.error("Login error (HTTP/Network):", responseAction.error);
        dispatch(loginRejected(responseAction.error));
        toast.error(errorMessage);
      } else {
        console.error("Unexpected login response structure:", responseAction);
        dispatch(loginRejected({ message: "Unexpected response from server." }));
        toast.error("An unexpected error occurred during login.");
      }
    } catch (err) {
      console.error("Critical error during login attempt (outer catch):", err);
      const errorMessage = err.message || "A critical unexpected error occurred.";
      const errorToDispatch = err.data ? err : { message: errorMessage, originalError: err };
      dispatch(loginRejected(errorToDispatch));
      toast.error(errorMessage);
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
    <AuthLayout
      title="Sign In"
      subtitle="Enter your credentials to access your account"
    >
      <form onSubmit={onSubmit} className="space-y-6 ">
        <motion.div className="animate-fade-in">
          <label htmlFor="email" className=" items-center gap-1 text-m font-bold flex">
          <HiOutlineMail />  Email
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
          <label htmlFor="password" className="flex items-center gap-1 text-m font-bold">
           <RiLockPasswordLine /> Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              name="password"
              value={formData.password}
              onChange={onChange}
              className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent pr-10"
              required
            />
            <span
              className="absolute right-3 top-[55%] transform -translate-y-1/2 cursor-pointer text-gray-400 hover:text-teal-600"
              onClick={() => setShowPassword((prev) => !prev)}
              tabIndex={0}
              role="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
            </span>
          </div>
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
          className="button w-full text-white py-2 bg-primary hover:bg-teal-600 rounded-lg text-lg font-semibold transition-transform duration-300 ease-in-out"
          disabled={isLoading} // Disable if loading
        >
          {isLoading ? "Signing In.." : "Sign In"}
        </button>
      </form>
      <p className="mt-6 text-center text-m font-semibold">
        Don't have an account?{" "}
        <span
          className="text-primary hover:underline cursor-pointer "
          onClick={() => navigate("/register")}
        >
          Sign Up
        </span>
      </p>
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
          <TbDeviceMobileMessage className="w-12 h-12" /> <span>MOBILE OTP LOGIN</span>
        </button>
      </div>
    
      <ToastContainer />
    </AuthLayout>
  );
};

export default SignIn;
