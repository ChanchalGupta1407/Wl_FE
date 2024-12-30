import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  loadAuthFromStorage,
  register,
} from "../services/Restaurant Manager/auth/authSlice";
import { RiHomeSmileLine } from "react-icons/ri";
import { addRole } from "../services/Restaurant Manager/Restaurants/restaurantSlice";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { resetState as authResetState } from "../services/Restaurant Manager/auth/authSlice";

const Register = () => {
  const roleFromAuth = useSelector((store) => store?.auth?.user?.role);
  const rolefromRedux = useSelector((store) => store?.restaurantData?.role);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error } = useSelector((state) => state.auth);
  const [isFormValid, setIsFormValid] = useState(false); // Define isFormValid here
  const [passwordError, setPasswordError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    restaurant_name: "",
    address: "",
    opening_time: "",
    closing_time: "",
    status: "Closed",
    role: rolefromRedux,
    emailError: "",
    contactError: "",
    contact_no: "",
  });

  let formReqBody = {};

  useEffect(() => {
    formReqBody = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      restaurant_name: formData.restaurant_name,
      address: formData.address,
      status: formData.status,
      role: formData.role,
      contact_no: formData.contact_no,
    };
  }, [formData]);
  const isRegistering = useSelector((state) => state.auth.loading);
  
  const handleClick = () => {
    const role = window.localStorage.getItem("role") || "";
    if (role === "referral_partner") {
      navigate("/referralPartnerHome");
    } else if (role === "restaurant_manager") {
      navigate("/");
    } else {
      navigate("/");
    }
  };
  const role = useSelector((store) => store?.auth?.user?.role);

  const onHandleClick = () => {
    navigate("/forgotPassword");
  };

  useEffect(() => {
    return () => {
      dispatch(authResetState());
    };
  }, [dispatch]);
  

  useEffect(() => {
    dispatch(addRole(window.localStorage.getItem("role")));
  }, []);

  useEffect(() => {
    dispatch(loadAuthFromStorage());
  }, [dispatch]);

  useEffect(() => {
    if (window.localStorage.getItem("isSignedIn")) {
      if (roleFromAuth === "restaurant_manager") {
        navigate("/restaurant_manager");
      } else if (roleFromAuth === "referral_partner") {
        navigate("/referral_partner/dashboard");
      } else if (roleFromAuth === "admin") {
        navigate("/admin/dashboard");
      }
    }
  }, []);

  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();

    if (formData.emailError || formData.contactError) {
      toast.error("Please fix the errors before submitting.");
      return;
    }

    dispatch(register(formReqBody))
      .unwrap()
      .then(() => {
        toast.success("Registration successful!");

        navigate("/signin"); // Redirect on success
      })
      .catch(() => {
        const errorMessage = error;
        toast.error(errorMessage
          // "Oops! Something went wrong during sign-up. Please try again in a few moments."
        );
      });
  };

  const handleContactChange = (e) => {
    const contact_no = e.target.value;
    setFormData({
      ...formData,
      contact_no,
      contactError: "", // Clear error on change
    });
    validatePhoneNumber(contact_no);
  };

  function validatePhoneNumber(contact_no) {
    const contactPattern = /^\d{10}$/;
    if (!contactPattern.test(contact_no)) {
      setFormData((prevData) => ({
        ...prevData,
        contactError: "Please enter a valid mobile number",
      }));
      setIsFormValid(false);
    } else {
      setFormData((prevData) => ({
        ...prevData,
        contactError: "",
      }));
      setIsFormValid(true);
    }
  }

  const handleEmailChange = (e) => {
    setFormData({
      ...formData,
      email: e.target.value,
      emailError: "",
    });
  };

  const validateEmail = () => {
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(formData.email)) {
      setFormData((prevData) => ({
        ...prevData,
        emailError: "Please enter a valid email addresss",
      }));
    } else {
      setFormData((prevData) => ({
        ...prevData,
        emailError: "",
      }));
    }
  };

  const handlePasswordChange = (e) => {
    const { value } = e.target;
    setFormData({ ...formData, password: value });
    if (value.length < 8) {
      setPasswordError("Password must be at least 8 characters long.");
    } else if (!/[A-Z]/.test(value)) {
      setPasswordError("Password must contain at least one uppercase letter.");
    } else if (!/[0-9]/.test(value)) {
      setPasswordError("Password must contain at least one number.");
    } else if (!/[!@#$%^&*]/.test(value)) {
      setPasswordError("Password must contain at least one special character.");
    } else {
      setPasswordError("");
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

  return (
    <div className="relative flex items-center justify-center   min-h-screen">
      {/* Blurred Background Image */}
      <div className="sidebar-background absolute inset-0 bg-cover bg-center blur-sm "></div>

      {/* Form Container */}
      <div className="relative mt-12 mb-12 bg-white bg-opacity-90 backdrop-blur-md p-10 rounded-lg shadow-lg w-full max-w-md border-2 border-teal-600 hover:border-teal-400 hover:shadow-black hover:shadow-2xl ">
        <h2 className="text-3xl font-bold text-center mb-4">
          Create an Account
        </h2>
        {error && (
          <div className="bg-red-500 text-white p-2 mb-4 rounded">
            {error.message}
          </div>
        )}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-m font-bold">
              User Name
            </label>
            <input
              type="text"
              placeholder="Name"
              name="name"
              value={formData.name}
              onChange={onChange}
              className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-m font-bold">
              Email
            </label>
            <input
              type="email"
              placeholder="Email"
              name="email"
              value={formData.email}
              onChange={handleEmailChange}
              onBlur={validateEmail}
              className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              required
            />
            {formData.emailError && (
              <p className="text-red-500 text-sm mt-1">{formData.emailError}</p>
            )}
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
              onChange={handlePasswordChange}
              className={`mt-1 border rounded-md w-full p-3 focus:outline-none ${
                passwordError
                  ? "border-gray-300 focus:ring-2 focus:ring-teal-500"
                  : "border-gray-300 focus:ring-2 focus:ring-teal-500"
              }`}
              required
            />
            {passwordError && (
              <p className="text-red-500 text-sm mt-2">{passwordError}</p>
            )}
          </div>
          {rolefromRedux === "restaurant_manager" && (
            <>
              <div>
                <label
                  htmlFor="restaurant_name"
                  className="block text-m font-bold"
                >
                  Entity Name
                </label>
                <input
                  type="text"
                  placeholder="Entity Name"
                  name="restaurant_name"
                  value={formData.restaurant_name}
                  onChange={onChange}
                  className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label htmlFor="address" className="block text-m font-bold">
                  Address
                </label>
                <input
                  type="text"
                  placeholder="Address"
                  name="address"
                  value={formData.address}
                  onChange={onChange}
                  className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  required
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="contactNo" className="block text-m font-bold">
              Contact No.
            </label>

            <input
              type="number" // Changed from 'number' to 'text'
              placeholder="Contact No"
              name="contact_no"
              value={formData.contact_no}
              onChange={handleContactChange}
              onBlur={() => validatePhoneNumber(formData.contact_no)}
              className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              required
            />

            {formData.contactError && (
              <p className="text-red-500 text-sm mt-1">
                {formData.contactError}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full button text-white py-2 rounded-lg text-lg font-semibold transition duration-200"
            disabled={!isFormValid || isRegistering} // Disable if form is invalid or loading
          >
            {isRegistering ? "Registering..." : "Register"}
          </button>
          <button
            type="button"
            className="w-full text-color font-semibold text-center mt-4 hover:underline"
            onClick={onHandleClick}
          >
            Forgot Password?
          </button>
        </form>
        <p className="mt-6 text-center text-m font-semibold">
          Already have an account?{" "}
          <span
            className="text-color hover:underline cursor-pointer "
            onClick={() => navigate("/signin")}
          >
            Sign In
          </span>
        </p>
        <p
          className=" text-color mt-6 text-center text-m font-semibold  hover:underline cursor-pointer "
          onClick={handleClick}
        >
          <span> Go To Home</span>
        </p>
      </div>
      <ToastContainer />
    </div>
  );
};

export default Register;
