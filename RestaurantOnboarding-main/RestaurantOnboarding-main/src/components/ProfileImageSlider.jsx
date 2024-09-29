import React, { useState } from 'react';
import Slider from 'react-slick';
import { FaEdit } from 'react-icons/fa';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import EditImagesOverlay from './EditImagesOverlay';

const ProfileImageSlider = ({ images, togglePopup }) => {



  const settings = {
    dots: true,
    infinite: true,
    speed: 400,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplaySpeed: 3000,
    cssEase: 'linear',
    arrows: false,
    appendDots: dots => (
      <ul style={{ margin: "0px" }}> {dots.slice(0, 3)} </ul>
    ),
  };

  return (
    <div className="w-full max-w-screen-2xl mx-auto relative">
      <Slider {...settings} className="h-full">
        {images.map((image, index) => (
          <div key={index} className="h-full relative">
            <img
              src={image}
              alt={`Slide ${index}`}
              className="absolute w-full h-full object-cover overflow-hidden"
            />
          </div>
        ))}
      </Slider>
      <div
        className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 cursor-pointer"
        onClick={togglePopup}
      >
        <FaEdit size="20px" />
      </div>

      
    </div>
  );
};

export default ProfileImageSlider;
