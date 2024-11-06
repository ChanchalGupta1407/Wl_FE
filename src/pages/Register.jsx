import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { register } from "../services/Restaurant Manager/auth/authSlice";
import { RiHomeSmileLine } from "react-icons/ri";
import { addRole } from "../../restaurantSlice";
const Register = () => {
  const role = useSelector((store) => store.restaurantData.role);
  // console.log(">>>> checking role: ", role);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    restaurant_name: "",
    address: "",
    opening_time: "",
    closing_time: "",
    status: "Closed",
    role: role,
    emailError: "",
    contactError: "",
    contact_no: ""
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
      contact_no: formData.contact_no
    }
  }, [formData]);

  const handleClick = () => {
    navigate("/");
  };

  useEffect(() => {
    dispatch(addRole(window.localStorage.getItem("role")));
  }, [])

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    console.log(formReqBody);
    dispatch(register(formReqBody))
      .unwrap()
      .then(() => {
        navigate("/signin"); // Redirect on success
      })
      .catch((err) => {
        alert("Oops! Something went wrong during sign-up. Please try again in a few moments.")
      });
    // try {
    //     await axios.post('auth/register', formData);
    //     navigate('/signin');
    // } catch (err) {
    //     console.error(err);
    //     alert('Registration failed');
    // }
  };

  const handleContactChange = (e) => {
    setFormData({
      ...formData,
      contact_no: e.target.value,
      contactError: "",
    });
  };

  function validatePhoneNumber() {
    const contactPattern = /^\d{10}$/;
    if (!contactPattern.test(formData.contact_no)) {
      setFormData((prevData) => ({
        ...prevData,
        contactError: "Please enter a valid mobile number",
      }));
    } else {
      setFormData((prevData) => ({
        ...prevData,
        contactError: "",
      }));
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


  useEffect(() => {
    if (window.localStorage.getItem("isSignedIn")) {
      navigate("/restaurant_manager");
    }
  }, []);

  return (
    <div className="relative flex items-center justify-center   min-h-screen">
      {/* Blurred Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center blur-sm "
        style={{
          backgroundImage: "linear-gradient(to bottom, #20B08E, #A2CBBC)",
        }}
      ></div>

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
              value={setFormData.email}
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
              onChange={onChange}
              className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              required
            />
          </div>
          {role === "restaurant_manager" && <div>
            <label htmlFor="restaurant_name" className="block text-m font-bold">
              Entity Name
            </label>
            <input
              type="text"
              placeholder="Restaurant Name"
              name="restaurant_name"
              value={formData.restaurant_name}
              onChange={onChange}
              className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              required
            />
          </div>}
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
          <div>
            <label htmlFor="contactNo" className="block text-m font-bold">
              Contact No.
            </label>
            <input
              type="number"
              placeholder="Contact No"
              name="contact_no"
              value={formData.contact_no}
              onChange={handleContactChange}
              onBlur={validatePhoneNumber}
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
            className="w-full bg-teal-400 text-white py-2 rounded-lg text-lg font-semibold hover:bg-teal-500 transition duration-200"
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>
        <p className="mt-6 text-center text-m font-semibold">
          Already have an account?{" "}
          {/* <a
            href="/signin"
            className="text-teal-500 hover:underline hover:text-teal-400"
          >
            Sign In
          </a> */}
          <span
            className="text-teal-500 hover:underline cursor-pointer hover:text-teal-400"
            onClick={() => navigate("/signin")}
          >
            Sign In
          </span>
        </p>
        <p
          className="mt-6 text-center text-m font-semibold hover:text-teal-400 hover:underline cursor-pointer text-teal-500"
          onClick={handleClick}
        >
          <span> Go To Home</span>
          {/* <a
            href="/register"
            className="text-teal-500 hover:underline hover:text-teal-400"
          >
            Sign Up
          </a> */}
        </p>
      </div>
    </div>
  );
};

export default Register;
