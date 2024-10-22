import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../services/Restaurant Manager/auth/authSlice";
import { useGetRestaurantDetailsQuery } from "../services/Restaurant Manager/Restaurants/apiRestaurant";

const SignIn = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [isVerified, setIsVerifed] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const { data: fetchedResData } = useGetRestaurantDetailsQuery(undefined, {
    skip: !isVerified,
  });
  

  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();

    const resultAction = await dispatch(login(formData));

   

    // console.log(resultAction);

    if (login.fulfilled.match(resultAction)) 
    {

      window.localStorage.setItem(
        "token",
        resultAction.payload.token.replace('"', "")
      );
        setIsVerifed(true);
      if (resultAction.payload.user.role === "admin")
      {
        navigate("/admin");
      } 
      else if (resultAction.payload.user.role === "restaurant_manager")
      {
        if (isVerified && fetchedResData?.data.owner?.isNewUser) {
          // console.log("fetched res data >> " , fetchedResData)
          navigate("/restaurant_manager/profile");
        } else if (isVerified && !fetchedResData.data.owner.isNewUser) {
          console.log(fetchedResData?.data.owner?.isNewUser);
        navigate("/restaurant_manager");

        }
      }
      else
        alert("Invalid role");
    } 
    else 
    {
      // console.error(resultAction.payload);
      alert("Login failed");
    }
    // try {
    //   const response = await axios.post("/api/auth/login", formData);
    //   console.log("Login response:", response.data);
    //   localStorage.setItem("token", response.data.token);
    //   // localStorage.setItem('user', JSON.stringify(response.data.user));

    //   // Role-based redirection
    //   if (response.data.user.role === "admin") {
    //     navigate("/admin");
    //   } else if (response.data.user.role === "restaurant_manager") {
    //     navigate("/RestaurantManager");
    //   } else {
    //     alert("Invalid role");
    //   }
    // } catch (err) {
    //   console.error(err);
    //   alert("Login failed");
    // }
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen">
      {/* Blurred Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center blur-sm "
        style={{
          //   backgroundImage:
          //     "url('https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnUpmwveDzY4Jy_cJh7uJWekNMfaBgyvSg5g&s')",
          backgroundImage: "linear-gradient(to bottom, #20B08E, #A2CBBC)", // Adjust the second color as needed
        }}
      ></div>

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
            className="w-full bg-teal-400 text-white py-2 rounded-lg text-lg font-semibold hover:bg-teal-500 transition duration-200"
          >
            {loading ? "Signing In.." : "Sign In"}
          </button>
        </form>
        {error && <p className="text-red-600 mt-4">{error}</p>}
        <p className="mt-6 text-center text-m font-semibold">
          Don't have an account?{" "}
          <a
            href="/register"
            className="text-teal-500 hover:underline hover:text-teal-400"
          >
            Sign Up
          </a>
        </p>
      </div>
    </div>
  );
};

export default SignIn;
