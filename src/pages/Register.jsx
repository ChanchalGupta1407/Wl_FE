import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useRegisterMutation } from "../services/EntityManager/auth/authApiSlice";
import { RiHomeSmileLine } from "react-icons/ri";
import { addRole } from "../services/EntityManager/Entity/entitySlice";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion } from "framer-motion";
import {
  registerPending,
  registerFulfilled,
  registerRejected,
  resetState as authResetState,
  loadAuthFromStorage,
} from "../services/EntityManager/auth/authSlice";
import AuthLayout from "../components/AuthLayout";
import { PiAddressBook } from "react-icons/pi";
import { RiLockPasswordLine } from "react-icons/ri";
import { HiOutlineMail } from "react-icons/hi";
import { LuContact } from "react-icons/lu";
import { FiUser } from "react-icons/fi";
import { MdOutlinePermIdentity } from "react-icons/md";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const Register = () => {
  const roleFromAuth = useSelector((store) => store?.auth?.user?.role);
  const rolefromRedux = useSelector((store) => store?.entityData?.role);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [register] = useRegisterMutation();
  const [isFormValid, setIsFormValid] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showVerificationMessage, setShowVerificationMessage] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [location, setLocation] = useState(null);

  const initialFormData = {
    name: "",
    email: "",
    password: "",
    entity_name: "",
    address: "",
    opening_time: "",
    closing_time: "",
    status: "Closed",
    role: rolefromRedux || "entity_manager",
    emailError: "",
    contactError: "",
    contact_no: "",
    location: "",
  };

  const [formData, setFormData] = useState(initialFormData);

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

  useEffect(() => {
    return () => {
      dispatch(authResetState());
    };
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      const errorMessage = error?.data?.message || "Registration failed";
      toast.error(errorMessage);
    }
  }, [error]);

  useEffect(() => {
    dispatch(addRole(window.localStorage.getItem("role")));
  }, []);

  useEffect(() => {
    if (window.localStorage.getItem("isSignedIn")) {
      if (roleFromAuth === "entity_manager") {
        navigate("/entity_manager");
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

    const formReqBody = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      entity_name: formData.entity_name,
      address: formData.address,
      status: formData.status,
      role: formData.role,
      contact_no: formData.contact_no,
      location: location || null,
    };

    setIsLoading(true);
    dispatch(registerPending());
    try {
      const result = await register(formReqBody).unwrap();
      dispatch(registerFulfilled(result));
      toast.success(
        "Registration successful! Please check your email to verify your account."
      );
      setShowVerificationMessage(true);

      setFormData(initialFormData);
      setPasswordError("");
    } catch (err) {
      setError(err);
      dispatch(registerRejected(err));
      toast.error("Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleContactChange = (e) => {
    const contact_no = e.target.value;
    setFormData({
      ...formData,
      contact_no,
      contactError: "",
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
        emailError: "Please enter a valid email address",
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
      if (role === "entity_manager") {
        navigate("/entity_manager");
      } else if (role === "referral_partner") {
        navigate("/referral_partner/dashboard");
      } else if (role === "admin") {
        navigate("/admin/dashboard");
      }
    }
  }, []);

  const requestLocationSilently = () => {
    if (!navigator.geolocation) {
      return; // Silently fail if geolocation not supported
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lng: longitude });
      },
      (error) => {
        console.error("Error getting location:", error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  useEffect(() => {
    requestLocationSilently();
  }, []);

  return (
    <AuthLayout
      title={
        showVerificationMessage
          ? "Registration Successful"
          : "Create an Account"
      }
      subtitle={
        showVerificationMessage
          ? "Please check your email to verify your account."
          : "Sign up to get started with our platform"
      }
    >
      {showVerificationMessage ? (
        <div className="text-center p-4">
          <p className="text-lg font-semibold text-gray-700 mb-4">
            Thank you for registering!
          </p>
          <p className="text-md text-gray-600">
            A verification link has been sent to your email address:{" "}
            <strong>{formData.email}</strong>. Please click on the link to
            activate your account.
          </p>
          <p className="mt-4 text-md text-gray-600">
            If you don't see the email, please check your spam folder.
          </p>
          <Link
            to="/signin"
            className="mt-6 button text-white bg-teal-600 hover:bg-teal-700 py-2 px-4 rounded-lg text-lg font-semibold transition duration-200"
          >
            Go to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" autoComplete="off">
          <div>
            <label
              htmlFor="name"
              className="flex items-center gap-1 text-m font-bold"
            >
              <FiUser /> User Name
            </label>
            <input
              type="text"
              placeholder="Name"
              name="name"
              value={formData.name}
              onChange={onChange}
              className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              required
              autoComplete="off"
            />
          </div>
          <div className="flex justify-between items-center w-full gap-3 md:flex-row flex-col">
            <div className="w-full">
              <label
                htmlFor="email"
                className="flex items-center gap-1 text-m font-bold"
              >
                <HiOutlineMail /> Email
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
                autoComplete="off"
              />
              {formData.emailError && (
                <p className="text-red-500 text-sm mt-1">
                  {formData.emailError}
                </p>
              )}
            </div>
            <div className="w-full">
              <label
                htmlFor="contactNo"
                className="flex items-center gap-1 text-m font-bold"
              >
                <LuContact /> Contact No.
              </label>
              <input
                type="number"
                placeholder="Contact No"
                name="contact_no"
                value={formData.contact_no}
                onChange={handleContactChange}
                onBlur={() => validatePhoneNumber(formData.contact_no)}
                className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                required
                autoComplete="off"
              />
              {formData.contactError && (
                <p className="text-red-500 text-sm mt-1">
                  {formData.contactError}
                </p>
              )}
            </div>
          </div>
          <div>
            <label
              htmlFor="password"
              className="flex items-center gap-1 text-m font-bold"
            >
              <RiLockPasswordLine /> Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                name="password"
                value={formData.password}
                onChange={handlePasswordChange}
                className={`mt-1 border rounded-md w-full p-3 focus:outline-none ${
                  passwordError
                    ? "border-gray-300 focus:ring-2 focus:ring-teal-500"
                    : "border-gray-300 focus:ring-2 focus:ring-teal-500"
                } pr-10`}
                required
                autoComplete="new-password"
              />
              <span
                className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-400 hover:text-teal-600"
                onClick={() => setShowPassword((prev) => !prev)}
                tabIndex={0}
                role="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
              </span>
            </div>
            {passwordError && (
              <p className="text-red-500 text-sm mt-2">{passwordError}</p>
            )}
          </div>
          {rolefromRedux === "entity_manager" && (
            <>
              <div>
                <label
                  htmlFor="entity_name"
                  className="flex items-center gap-1 text-m font-bold"
                >
                  <MdOutlinePermIdentity /> Entity Name
                </label>
                <input
                  type="text"
                  placeholder="Entity Name"
                  name="entity_name"
                  value={formData.entity_name}
                  onChange={onChange}
                  className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  required
                  autoComplete="off"
                />
              </div>
              <div>
                <label
                  htmlFor="address"
                  className="flex items-center gap-1 text-m font-bold"
                >
                  <PiAddressBook /> Address
                </label>
                <input
                  type="text"
                  placeholder="Address"
                  name="address"
                  value={formData.address}
                  onChange={onChange}
                  className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  required
                  autoComplete="off"
                />
              </div>
            </>
          )}
          <button
            type="submit"
            className="w-full button text-white bg-teal-600 hover:bg-teal-700 py-3 rounded-lg text-lg font-semibold transition duration-200"
            disabled={!isFormValid || isLoading}
          >
            {isLoading ? "Registering..." : "Register"}
          </button>
        </form>
      )}
      <div className="mt-6 text-center text-m font-semibold">
        Already have an account?{" "}
        <span
          className="text-teal-600 hover:underline cursor-pointer"
          onClick={() => navigate("/signin")}
        >
          Sign In
        </span>
      </div>

      <ToastContainer />
    </AuthLayout>
  );
};

export default Register;

// import React, { useEffect, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import { useRegisterMutation } from "../services/EntityManager/auth/authApiSlice";
// import { RiHomeSmileLine } from "react-icons/ri";
// import { addRole } from "../services/EntityManager/Entity/entitySlice";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import { motion } from "framer-motion";
// import {
//   registerPending,
//   registerFulfilled,
//   registerRejected,
//   resetState as authResetState,
//   loadAuthFromStorage,
// } from "../services/EntityManager/auth/authSlice";
// import AuthLayout from "../components/AuthLayout";
// import { PiAddressBook } from "react-icons/pi";
// import { RiLockPasswordLine } from "react-icons/ri";
// import { HiOutlineMail } from "react-icons/hi";
// import { LuContact } from "react-icons/lu";
// import { FiUser } from "react-icons/fi";
// import { MdOutlinePermIdentity } from "react-icons/md";
// import { FaEye, FaEyeSlash } from "react-icons/fa";

// const Register = () => {
//   const roleFromAuth = useSelector((store) => store?.auth?.user?.role);
//   const rolefromRedux = useSelector((store) => store?.entityData?.role);
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const [register] = useRegisterMutation();
//   const [isFormValid, setIsFormValid] = useState(false);
//   const [passwordError, setPasswordError] = useState("");
//   const [error, setError] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [showVerificationMessage, setShowVerificationMessage] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [location, setLocation] = useState(null);
//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     password: "",
//     entity_name: "",
//     address: "",
//     opening_time: "",
//     closing_time: "",
//     status: "Closed",
//     role: rolefromRedux || "entity_manager",
//     emailError: "",
//     contactError: "",
//     contact_no: "",
//     location: "",
//   });

//   const handleClick = () => {
//     const role = window.localStorage.getItem("role") || "";
//     if (role === "referral_partner") {
//       navigate("/referralPartnerHome");
//     } else if (role === "entity_manager") {
//       navigate("/");
//     } else {
//       navigate("/");
//     }
//   };

//   useEffect(() => {
//     return () => {
//       dispatch(authResetState());
//     };
//   }, [dispatch]);

//   useEffect(() => {
//     if (error) {
//       const errorMessage = error?.data?.message || "Registration failed";
//       toast.error(errorMessage);
//     }
//   }, [error]);

//   useEffect(() => {
//     dispatch(addRole(window.localStorage.getItem("role")));
//   }, []);

//   useEffect(() => {
//     if (window.localStorage.getItem("isSignedIn")) {
//       if (roleFromAuth === "entity_manager") {
//         navigate("/entity_manager");
//       } else if (roleFromAuth === "referral_partner") {
//         navigate("/referral_partner/dashboard");
//       } else if (roleFromAuth === "admin") {
//         navigate("/admin/dashboard");
//       }
//     }
//   }, []);

//   const onChange = (e) =>
//     setFormData({ ...formData, [e.target.name]: e.target.value });

//   const onSubmit = async (e) => {
//     e.preventDefault();

//     if (formData.emailError || formData.contactError) {
//       toast.error("Please fix the errors before submitting.");
//       return;
//     }

//     const formReqBody = {
//       name: formData.name,
//       email: formData.email,
//       password: formData.password,
//       entity_name: formData.entity_name,
//       address: formData.address,
//       status: formData.status,
//       role: formData.role,
//       contact_no: formData.contact_no,
//       location: location || null,
//     };

//     setIsLoading(true);
//     dispatch(registerPending());
//     try {
//       const result = await register(formReqBody).unwrap();
//       dispatch(registerFulfilled(result));
//       toast.success(
//         "Registration successful! Please check your email to verify your account."
//       );
//       setShowVerificationMessage(true);
//     } catch (err) {
//       setError(err);
//       dispatch(registerRejected(err));
//       toast.error("Registration failed");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleContactChange = (e) => {
//     const contact_no = e.target.value;
//     setFormData({
//       ...formData,
//       contact_no,
//       contactError: "",
//     });
//     validatePhoneNumber(contact_no);
//   };

//   function validatePhoneNumber(contact_no) {
//     const contactPattern = /^\d{10}$/;
//     if (!contactPattern.test(contact_no)) {
//       setFormData((prevData) => ({
//         ...prevData,
//         contactError: "Please enter a valid mobile number",
//       }));
//       setIsFormValid(false);
//     } else {
//       setFormData((prevData) => ({
//         ...prevData,
//         contactError: "",
//       }));
//       setIsFormValid(true);
//     }
//   }

//   const handleEmailChange = (e) => {
//     setFormData({
//       ...formData,
//       email: e.target.value,
//       emailError: "",
//     });
//   };

//   const validateEmail = () => {
//     const emailRegex = /\S+@\S+\.\S+/;
//     if (!emailRegex.test(formData.email)) {
//       setFormData((prevData) => ({
//         ...prevData,
//         emailError: "Please enter a valid email address",
//       }));
//     } else {
//       setFormData((prevData) => ({
//         ...prevData,
//         emailError: "",
//       }));
//     }
//   };

//   const handlePasswordChange = (e) => {
//     const { value } = e.target;
//     setFormData({ ...formData, password: value });
//     if (value.length < 8) {
//       setPasswordError("Password must be at least 8 characters long.");
//     } else if (!/[A-Z]/.test(value)) {
//       setPasswordError("Password must contain at least one uppercase letter.");
//     } else if (!/[0-9]/.test(value)) {
//       setPasswordError("Password must contain at least one number.");
//     } else if (!/[!@#$%^&*]/.test(value)) {
//       setPasswordError("Password must contain at least one special character.");
//     } else {
//       setPasswordError("");
//     }
//   };

//   useEffect(() => {
//     if (window.localStorage.getItem("auth")) {
//       if (role === "entity_manager") {
//         navigate("/entity_manager");
//       } else if (role === "referral_partner") {
//         navigate("/referral_partner/dashboard");
//       } else if (role === "admin") {
//         navigate("/admin/dashboard");
//       }
//     }
//   }, []);

//   const requestLocationSilently = () => {
//     if (!navigator.geolocation) {
//       return; // Silently fail if geolocation not supported
//     }

//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         const { latitude, longitude } = position.coords;
//         setLocation({ lat: latitude, lng: longitude });
//       },
//       (error) => {
//         console.error("Error getting location:", error);
//       },
//       {
//         enableHighAccuracy: true,
//         timeout: 10000,
//         maximumAge: 60000,
//       }
//     );
//   };

//   useEffect(() => {
//     requestLocationSilently();
//   }, []);

//   return (
//     <AuthLayout
//       title={
//         showVerificationMessage
//           ? "Registration Successful"
//           : "Create an Account"
//       }
//       subtitle={
//         showVerificationMessage
//           ? "Please check your email to verify your account."
//           : "Sign up to get started with our platform"
//       }
//     >
//       {showVerificationMessage ? (
//         <div className="text-center p-4">
//           <p className="text-lg font-semibold text-gray-700 mb-4">
//             Thank you for registering!
//           </p>
//           <p className="text-md text-gray-600">
//             A verification link has been sent to your email address:{" "}
//             <strong>{formData.email}</strong>. Please click on the link to
//             activate your account.
//           </p>
//           <p className="mt-4 text-md text-gray-600">
//             If you don't see the email, please check your spam folder.
//           </p>
//           <Link
//             to="/signin"
//             className="mt-6 button text-white bg-teal-600 hover:bg-teal-700 py-2 px-4 rounded-lg text-lg font-semibold transition duration-200"
//           >
//             Go to Sign In
//           </Link>
//         </div>
//       ) : (
//         <form onSubmit={onSubmit} className="space-y-4" autoComplete="off">
//           <div>
//             <label
//               htmlFor="name"
//               className="flex items-center gap-1 text-m font-bold"
//             >
//               <FiUser /> User Name
//             </label>
//             <input
//               type="text"
//               placeholder="Name"
//               name="name"
//               value={formData.name}
//               onChange={onChange}
//               className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
//               required
//               autoComplete="off"
//             />
//           </div>
//           <div className="flex justify-between items-center w-full gap-3 md:flex-row flex-col">
//             <div className="w-full">
//               <label
//                 htmlFor="email"
//                 className="flex items-center gap-1 text-m font-bold"
//               >
//                 <HiOutlineMail /> Email
//               </label>
//               <input
//                 type="email"
//                 placeholder="Email"
//                 name="email"
//                 value={formData.email}
//                 onChange={handleEmailChange}
//                 onBlur={validateEmail}
//                 className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
//                 required
//                 autoComplete="off"
//               />
//               {formData.emailError && (
//                 <p className="text-red-500 text-sm mt-1">
//                   {formData.emailError}
//                 </p>
//               )}
//             </div>
//             <div className="w-full">
//               <label
//                 htmlFor="contactNo"
//                 className="flex items-center gap-1 text-m font-bold"
//               >
//                 <LuContact /> Contact No.
//               </label>
//               <input
//                 type="number"
//                 placeholder="Contact No"
//                 name="contact_no"
//                 value={formData.contact_no}
//                 onChange={handleContactChange}
//                 onBlur={() => validatePhoneNumber(formData.contact_no)}
//                 className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
//                 required
//                 autoComplete="off"
//               />
//               {formData.contactError && (
//                 <p className="text-red-500 text-sm mt-1">
//                   {formData.contactError}
//                 </p>
//               )}
//             </div>
//           </div>
//           <div>
//             <label
//               htmlFor="password"
//               className="flex items-center gap-1 text-m font-bold"
//             >
//               <RiLockPasswordLine /> Password
//             </label>
//             <div className="relative">
//               <input
//                 type={showPassword ? "text" : "password"}
//                 placeholder="Password"
//                 name="password"
//                 value={formData.password}
//                 onChange={handlePasswordChange}
//                 className={`mt-1 border rounded-md w-full p-3 focus:outline-none ${
//                   passwordError
//                     ? "border-gray-300 focus:ring-2 focus:ring-teal-500"
//                     : "border-gray-300 focus:ring-2 focus:ring-teal-500"
//                 } pr-10`}
//                 required
//                 autoComplete="new-password"
//               />
//               <span
//                 className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-400 hover:text-teal-600"
//                 onClick={() => setShowPassword((prev) => !prev)}
//                 tabIndex={0}
//                 role="button"
//                 aria-label={showPassword ? "Hide password" : "Show password"}
//               >
//                 {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
//               </span>
//             </div>
//             {passwordError && (
//               <p className="text-red-500 text-sm mt-2">{passwordError}</p>
//             )}
//           </div>
//           {rolefromRedux === "entity_manager" && (
//             <>
//               <div>
//                 <label
//                   htmlFor="entity_name"
//                   className="flex items-center gap-1 text-m font-bold"
//                 >
//                   <MdOutlinePermIdentity /> Entity Name
//                 </label>
//                 <input
//                   type="text"
//                   placeholder="Entity Name"
//                   name="entity_name"
//                   value={formData.entity_name}
//                   onChange={onChange}
//                   className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
//                   required
//                   autoComplete="off"
//                 />
//               </div>
//               <div>
//                 <label
//                   htmlFor="address"
//                   className="flex items-center gap-1 text-m font-bold"
//                 >
//                   <PiAddressBook /> Address
//                 </label>
//                 <input
//                   type="text"
//                   placeholder="Address"
//                   name="address"
//                   value={formData.address}
//                   onChange={onChange}
//                   className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
//                   required
//                   autoComplete="off"
//                 />
//               </div>
//             </>
//           )}
//           <button
//             type="submit"
//             className="w-full button text-white bg-teal-600 hover:bg-teal-700 py-3 rounded-lg text-lg font-semibold transition duration-200"
//             disabled={!isFormValid || isLoading}
//           >
//             {isLoading ? "Registering..." : "Register"}
//           </button>
//         </form>
//       )}
//       <div className="mt-6 text-center text-m font-semibold">
//         Already have an account?{" "}
//         <span
//           className="text-teal-600 hover:underline cursor-pointer"
//           onClick={() => navigate("/signin")}
//         >
//           Sign In
//         </span>
//       </div>

//       <ToastContainer />
//     </AuthLayout>
//   );
// };

// export default Register;
