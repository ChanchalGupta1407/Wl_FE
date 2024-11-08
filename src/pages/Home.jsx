import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { Parallax } from "react-parallax";
import Navbar from "../components/Navbar";
import AboutUs from "./AboutUs";
import Footer from "./Footer";
import "./Home.css";
import img3 from "../assets/hq720.jpg";
import Offering from "../components/Offering";
import Partners from "../components/Partners";
import { addRole, addUserData, removeRole } from "../services/Restaurant Manager/Restaurants/restaurantSlice";
import { useDispatch } from "react-redux";

const Home = () => {
  const dispatch = useDispatch();

  const handleClick = () => {
    dispatch(addRole("restaurant_manager"));
    window.localStorage.setItem("role", "restaurant_manager");
  }


  const data = [
    {
      title: "Step 1",
      description:
        "Diam elitr kasd sed at elitr sed ipsum justo dolor sed clita amet diam.",
      image:
        "https://res.cloudinary.com/dqsqywrrk/image/upload/v1722527993/uploadFolder/e4hllrz7m8vzibznephu.png",
    },
    {
      title: "Step 2",
      description:
        "Diam elitr kasd sed at elitr sed ipsum justo dolor sed clita amet diam.",
      image:
        "https://res.cloudinary.com/dqsqywrrk/image/upload/v1722527832/uploadFolder/w1oa5xdn96t22qtvs5he.png",
    },
    {
      title: "Step 3",
      description:
        "Diam elitr kasd sed at elitr sed ipsum justo dolor sed clita amet diam.",
      image:
        "https://res.cloudinary.com/dqsqywrrk/image/upload/v1722526974/uploadFolder/bec9r3faowsh58eeh9al.png",
    },
    {
      title: "Step 4",
      description:
        "Diam elitr kasd sed at elitr sed ipsum justo dolor sed clita amet diam.",
      image:
        "https://res.cloudinary.com/dqsqywrrk/image/upload/v1722527631/uploadFolder/zzvjgss5a2lpmaytechi.png",
    },
  ];

  useEffect(() => {
    dispatch(removeRole());
  }, []);

  return (
    <div className="font-outfit">
      <Navbar />
      <Parallax
        bgImage={img3}
        strength={500}
        className="w-full h-auto object-cover overflow-hidden"
      >
        <div className="relative w-full h-[75vh] sm:h-[90vh] flex items-center justify-center text-center text-white">
          <div className="bg-black bg-opacity-50 p-4 sm:p-8 rounded-lg m-3">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold pb-2">
              Partner with WorkLeisure – Elevate Your Venue
            </h1>
            <p className="text-sm sm:text-base md:text-lg mt-4 sm:mt-8 mb-4 sm:mb-8 px-4 sm:px-8 md:px-12">
              Partner with us to turn your cafe or restaurant into a
              sought-after workspace for remote professionals. Attract a new
              crowd seeking high-speed internet, comfort, and great dining.
              Connect with freelancers and small businesses through our
              innovative app and grow your business effortlessly.
            </p>
            <div className="flex space-x-4 justify-center">
              <Link to="/register">
                <button className="modern-btn background" onClick={handleClick}>
                  Join Now
                </button>
              </Link>
            </div>
          </div>
        </div>
      </Parallax>
      {/* Our Process Section */}
      <div className="bg-gray-100 py-6 sm:py-10">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Our Process</h2>
          <p className="text-sm sm:text-base md:text-lg text-gray-600 px-4 md:px-0 ">
            At WorkLeisure, we have a simple yet effective process to help
            venues connect with remote workers. Here's how it works:
          </p>
        </div>
      </div>
      <div className="container mx-auto px-4 sm:px-6 md:px-10 py-8 sm:py-12 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {data.map((item, i) => (
            <section
              key={i}
              className="bg-white p-4 sm:p-6 rounded-lg shadow-2xl transition-transform transform hover:scale-105"
            >
              <img
                className="mx-auto w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-full"
                src={item.image}
                alt={item.title}
              />
              <h3 className="text-xl font-bold mt-6 mb-2 text-center">
                {item.title}
              </h3>
              <p className="text-center text-sm sm:text-base text-gray-700">
                {item.description}
              </p>
            </section>
          ))}
        </div>
      </div>
      <Parallax
        bgImage="https://images.unsplash.com/photo-1533777857889-4be7c70b33f7"
        strength={300}
        className="relative bg-fixed bg-cover bg-center h-[40vh] sm:h-[50vh]"
      >
        <div className="relative w-full h-[40vh] sm:h-[50vh] flex items-center justify-center text-center text-white">
          <div className="bg-black bg-opacity-50 p-8 rounded-lg">
            <h2 className="text-2xl md:text-4xl font-bold">
              Discover Our Story
            </h2>
            <p className="text-md md:text-xl mt-4">
              At WorkLeisure, we’re redefining remote work by connecting
              professionals with the best local venues. Whether it’s a quiet
              café for focus or a lively spot for collaboration, we ensure your
              workday is both productive and enjoyable.
            </p>
          </div>
        </div>
      </Parallax>
      <div id="about" className="mt-2">
        <AboutUs />
      </div>
      <div id="Offering" className="mt-2">
        <Offering />
      </div>
      <div id="Partners" className="mt-2">
        <Partners />
      </div>
      <div id="footer" className="mt-16">
        <Footer />
      </div>
    </div>
  );
};

export default Home;
