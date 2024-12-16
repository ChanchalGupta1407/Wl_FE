import React, { useState, useEffect } from "react";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";

const Offering = () => {
  const slides = [
    {
      title: "Game Zone",
      description:
        "Game Zone is a thrilling entertainment space packed with exciting video games, immersive experiences, and fun challenges for all ages.",
      image:
        "https://s3-alpha-sig.figma.com/img/653b/77b3/fae10fe927223ec88489072404611064?Expires=1734912000&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=j9L9kBnlhJEN8XUPfosIpkbjeF5LaxbJuLsMDjk7j-hpIg22Y2eHgHu9iknOxow2tZbNZOIEtJieJ4xU3BUutpqeU~nTLfDt4YMSm6Cd2m0AWn-o0uVaf52k66WOphSuJrU9XwLphoV1zUI8LJ7-9KV951CGwoHM4PFxUyGTWZN9o6IJqrJxKzL0myzF6aC86-UFWQJXoP0xFIsRF1amMlXfyGjPYrEBnhgwVIIOEVOC5oQr50L57iIMw7PlLj9dXpEvxW~ndahpBPViZioN4I2BquKgJy0M72IJ2yB7XWWLTWohLdyohZmr7zs8E1jIoPN98BFI3NFPyeUE3dgVOg__",
    },
    {
      title: "Pet-friendly",
      description:
        "A pet-friendly space welcomes pets, providing a comfortable environment for both animals and their owners.",
      image:
        "https://static.vecteezy.com/system/resources/previews/007/314/807/non_2x/pet-friendly-sign-stamp-with-paw-animal-icon-sticker-allowed-entrance-dog-and-cat-illustration-vector.jpg",
    },
    {
      title: "Nature Friendly",
      description:
        "Experience the perfect blend of work and leisure in harmony with nature, where productivity meets tranquility..",
      image:
        "https://img.freepik.com/free-photo/protect-environment_1048-3249.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid",
    },
    {
      title: "Cafe",
      description:
        "Relax, work, and connect in our cozy café, where productivity meets comfort and great coffee.",
      image:
        "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/1d/27/21/dd/last-bite-bar.jpg?w=600&h=400&s=1",
    },
    {
      title: "Restaurant",
      description:
        "Savor delicious meals while you work and unwind in our serene restaurant, where productivity meets relaxation.",
      image:
        "https://img.freepik.com/free-photo/restaurant-interior_1127-3392.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid",
    },
    {
      title: "Hotel",
      description:
        "Discover the perfect balance of work and relaxation at our hotel, where modern amenities meet serene comfort.",
      image:
        "https://img.freepik.com/free-photo/athletic-couple-arriving-ski-resort_482257-76721.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid",
    },
    {
      title: "Live Music",
      description:
        "Enjoy live music that perfectly complements your work and leisure, creating an inspiring and relaxing atmosphere.",
      image:
        "https://img.freepik.com/free-photo/long-hair-guitar-guy-vocalist-duet-singing_23-2148751623.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid",
    },
    {
      title: "Live Sports",
      description:
        "Catch live sports action while you work and relax, blending excitement with productivity in a vibrant atmosphere.",
      image:
        "https://img.freepik.com/premium-photo/man-watching-live-stream-football-match-tablet_746318-1055.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid",
    },
    {
      title: "Bar",
      description:
        "Unwind and socialize in our vibrant bar, where work meets leisure with refreshing drinks and a lively atmosphere.",
      image:
        "https://img.freepik.com/premium-vector/cocktail-drink-neon-label_24877-23530.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid",
    },
    {
      title: "Smoking Zone",
      description:
        "Enjoy designated smoking areas that balance relaxation with productivity, ensuring a comfortable environment for all.",
      image:
        "https://img.freepik.com/premium-vector/smoking-area-signs-with-direction-arrows-designated-smocking-area-signs_1056423-368.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid",
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    let interval;

    const handleAutoSlide = () => {
      const screenWidth = window.innerWidth;

      if (screenWidth < 1024) {
        interval = setInterval(() => {
          setCurrentIndex((prev) => (prev + 1) % slides.length);
        }, 8000);
      } else {
        clearInterval(interval);
      }
    };

    handleAutoSlide();

    window.addEventListener("resize", handleAutoSlide);

    return () => {
      clearInterval(interval);
      window.removeEventListener("resize", handleAutoSlide);
    };
  }, [slides.length]);

  return (
    <div className="py-5">
      <div className="container mx-auto text-center mb-8">
        <div className="flex items-center justify-center mb-10">
          <div className="border-t-2 border-teal-700 flex-grow mx-4"></div>
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-semibold text-teal-700">
            OUR WORKPLACE OFFERING
          </h2>
          <div className="border-t-2 border-teal-700 flex-grow mx-4"></div>
        </div>
      </div>

      <div className="relative w-full flex items-center justify-center">
        <div className="hidden lg:block">
          <button
            onClick={goToPrevious}
            className="relative right-8 button  w-10 h-10  flex items-center justify-center shadow-lg rounded-full border border-teal-200 hover:shadow-teal-600 transition-all duration-300"
          >
            <FaArrowLeft />
          </button>
        </div>

        <div className="w-full max-w-4xl mx-4 p-6 sidebar-background text-white shadow-lg rounded-2xl border border-teal-200 hover:shadow-teal-600 transition-all duration-300">
          <div className="flex flex-col lg:flex-row items-center">
            <img
              src={slides[currentIndex].image}
              alt={slides[currentIndex].title}
              className="w-[320px] h-[320px] object-cover rounded-xl lg:mb-0 lg:mr-6 p-4"
            />

            <div>
              <h3 className="text-2xl font-bold mb-10 font-serif text-center ">
                {slides[currentIndex].title}
              </h3>
              <p className="font-serif leading-normal mb-6 text-left text-md">
                {slides[currentIndex].description}
              </p>
              <div className="text-center sm:text-right sm:mr-6">
                <button className="bg-white mt-10 text-color font-semibold py-2 px-8 rounded transition hover:bg-[#20B08E] hover:text-white">
                  Read More
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="hidden lg:block">
          <button
            onClick={goToNext}
            className="relative left-8 button text-white w-10 h-10  flex items-center justify-center shadow-lg rounded-full border border-teal-200 hover:shadow-teal-600 transition-all duration-300"
          >
            <FaArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Offering;
