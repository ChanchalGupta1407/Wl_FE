import React, { useState } from "react";
import Slider from "react-slick";
import { FaEdit } from "react-icons/fa";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import EditImagesOverlay from "./EditImagesOverlay";

const ProfileImageSlider = ({ images, togglePopup }) => {
  const settings = {
    dots: true,
    infinite: true,
    speed: 400,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplaySpeed: 3000,
    cssEase: "linear",
    arrows: false,
    autoplay: true,
    appendDots: (dots) => (
      <ul style={{ margin: "0px" }}> {dots.slice(0, 3)} </ul>
    ),
  };

  return (
    <div className="absolute pr-4" style={{ width: "calc(100% - 35px)" }}>
      <Slider {...settings}>
        {images.map((image) => (
          <div className="h-[306px] w-[100px]">
            <img
              src={image}
              className="object-cover overflow-hidden h-full w-full"
            />
          </div>
        ))}
      </Slider>
      <div
        className="absolute z-20 top-3 right-7 text-gray-500 hover:text-gray-700 cursor-pointer"
        onClick={togglePopup}
      >
        <FaEdit size="25px" color="white" />
      </div>
    </div>
  );
};

export default ProfileImageSlider;
