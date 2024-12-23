import React, { useEffect } from "react";
import Navbar from "../components/Navbar";
import AboutUs from "./AboutUs";
import Footer from "./Footer";
import "./Home.css";
import home from "../assets/home.jpeg";
import Partners from "../components/Partners";
import {
  addRole,
  removeRole,
} from "../services/Restaurant Manager/Restaurants/restaurantSlice";
import { useDispatch } from "react-redux";
import Process from "../components/Process";
import Offering from "../components/Offering";
import BrandPartner from "../components/BrandPartner";
import {  useNavigate } from "react-router-dom";

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();


  const handleClick = () => {
    dispatch(addRole("restaurant_manager"));
    window.localStorage.setItem("role", "restaurant_manager");
    navigate("/register");
  };

  useEffect(() => {
    dispatch(removeRole());
  }, []);

  return (
    <div className="font-outfit bg-white w-full overflow-x-hidden">
      <Navbar />

      <div className="w-full bg-white container max-w-full flex flex-col-reverse lg:flex-row items-center py-5 px-4 lg:px-8">
        <div className="lg:w-1/2 w-full text-center lg:text-center mt-0 sm:mt-4 md:mt-0">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-2xl font-serif text-color font-extrabold leading-tight">
              Partner With WorkLeisure – Elevate Your Venue
            </h1>
          </div>
          <div>
            <p className="mt-7 text-sm sm:text-base lg:text-lg text-gray-600 font-Montserrat, sans-serif leading-relaxed">
              Partner with us to turn your cafe or restaurant into a
              sought-after workspace for remote professionals. Attract a new
              crowd seeking high-speed internet, comfort, and great dining.
              Connect with freelancers and small businesses through our
              innovative app and grow your business effortlessly.
            </p>
          </div>
          <div>
            <button
              className="mt-12 button text-white text-sm sm:text-base px-6 py-3 rounded-lg shadow-lg transition duration-300 ease-in-out"
              onClick={handleClick}
            >
              JOIN NOW
            </button>
          </div>
        </div>

        <div className="lg:w-1/2 w-full flex justify-center lg:justify-end mb-8 lg:mb-0">
          <img
            src={home}
            alt="WorkLeisure Coffee Shop Illustration"
            className="w-full max-w-sm sm:max-w-md lg:max-w-xl md:max-w-2xl h-auto"
          />
        </div>
      </div>

      <div id="about" className="mt-2">
        <AboutUs />
      </div>
      <div id="Offering" className="mt-2">
        <Process />
      </div>
      <div id="Partners" className="mt-2">
        <Partners />
      </div>
      <div id="Partners" className="mt-2">
        <Offering />
      </div>
      <div id="Partners" className="mt-2">
        <BrandPartner />
      </div>
      <div id="footer" className="mt-2">
        <Footer />
      </div>
    </div>
  );
};

export default Home;
