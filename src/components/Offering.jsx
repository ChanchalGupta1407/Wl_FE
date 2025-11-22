import React, { useState, useEffect } from 'react';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import Button from './common/Button';

const Offering = () => {
  const slides = [
    {
      title: 'Game Zone',
      description:
        'Game Zone is a thrilling entertainment space packed with exciting video games, immersive experiences, and fun challenges for all ages.',
      image:
        'https://img.freepik.com/free-vector/console-with-games-lettering-neon-sign-brick-background_1262-11854.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid',
    },
    {
      title: 'Pet-friendly',
      description:
        'A pet-friendly space welcomes pets, providing a comfortable environment for both animals and their owners.',
      image:
        'https://static.vecteezy.com/system/resources/previews/007/314/807/non_2x/pet-friendly-sign-stamp-with-paw-animal-icon-sticker-allowed-entrance-dog-and-cat-illustration-vector.jpg',
    },
    {
      title: 'Nature Friendly',
      description:
        'Experience the perfect blend of work and leisure in harmony with nature, where productivity meets tranquility..',
      image:
        'https://img.freepik.com/free-photo/protect-environment_1048-3249.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid',
    },
    {
      title: 'Cafe',
      description:
        'Relax, work, and connect in our cozy café, where productivity meets comfort and great coffee.',
      image:
        'https://dynamic-media-cdn.tripadvisor.com/media/photo-o/1d/27/21/dd/last-bite-bar.jpg?w=600&h=400&s=1',
    },
    {
      title: 'Entity',
      description:
        'Savor delicious meals while you work and unwind in our serene entity, where productivity meets relaxation.',
      image:
        'https://img.freepik.com/free-photo/entity-interior_1127-3392.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid',
    },
    {
      title: 'Hotel',
      description:
        'Discover the perfect balance of work and relaxation at our hotel, where modern amenities meet serene comfort.',
      image:
        'https://img.freepik.com/free-photo/athletic-couple-arriving-ski-resort_482257-76721.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid',
    },
    {
      title: 'Live Music',
      description:
        'Enjoy live music that perfectly complements your work and leisure, creating an inspiring and relaxing atmosphere.',
      image:
        'https://img.freepik.com/free-photo/long-hair-guitar-guy-vocalist-duet-singing_23-2148751623.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid',
    },
    {
      title: 'Live Sports',
      description:
        'Catch live sports action while you work and relax, blending excitement with productivity in a vibrant atmosphere.',
      image:
        'https://img.freepik.com/premium-photo/man-watching-live-stream-football-match-tablet_746318-1055.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid',
    },
    {
      title: 'Bar',
      description:
        'Unwind and socialize in our vibrant bar, where work meets leisure with refreshing drinks and a lively atmosphere.',
      image:
        'https://img.freepik.com/premium-vector/cocktail-drink-neon-label_24877-23530.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid',
    },
    {
      title: 'Smoking Zone',
      description:
        'Enjoy designated smoking areas that balance relaxation with productivity, ensuring a comfortable environment for all.',
      image:
        'https://img.freepik.com/premium-vector/smoking-area-signs-with-direction-arrows-designated-smocking-area-signs_1056423-368.jpg?uid=R177726546&ga=GA1.1.1021169122.1732007803&semt=ais_hybrid',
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

    window.addEventListener('resize', handleAutoSlide);

    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', handleAutoSlide);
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
          <Button
            onClick={goToPrevious}
            className="relative right-8 button  w-10 h-10  flex items-center justify-center shadow-lg rounded-full border border-teal-200 hover:shadow-teal-600 transition-all duration-300"
          >
            <FaArrowLeft />
          </Button>
        </div>

        <div className="w-full max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-4xl mx-4 p-4 sm:p-6 sidebar-background text-white shadow-lg rounded-2xl border border-teal-200 hover:shadow-teal-600 transition-all duration-300">
          <div className="flex flex-col lg:flex-row items-center">
            <img
              src={slides[currentIndex].image}
              alt={slides[currentIndex].title}
              className="w-[200px] h-[200px] sm:w-[250px] sm:h-[250px] md:w-[300px] md:h-[300px] lg:w-[320px] lg:h-[320px] xl:w-[350px] xl:h-[350px] object-cover rounded-xl lg:mb-0 lg:mr-6"
            />
            <div>
              <h3 className="text-xl sm:text-2xl md:text-2xl font-bold mb-10 font-Montserrat, sans-serif text-center">
                {slides[currentIndex].title}
              </h3>
              <p className="font-Montserrat, sans-serif leading-normal text-sm sm:text-base md:text-base text-left">
                {slides[currentIndex].description}
              </p>
            </div>
          </div>
        </div>

        <div className="hidden lg:block">
          <Button
            onClick={goToNext}
            className="relative left-8 button text-white w-10 h-10  flex items-center justify-center shadow-lg rounded-full border border-teal-200 hover:shadow-teal-600 transition-all duration-300"
          >
            <FaArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Offering;
