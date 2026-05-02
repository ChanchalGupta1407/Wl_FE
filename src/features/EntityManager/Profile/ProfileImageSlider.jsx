import React from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import Icon from '../../../components/Icon/Icon';

const ProfileImageSlider = ({ images = [], togglePopup }) => {
  const maxImages = 10;
  const displayImages = images.slice(0, maxImages);

  const settings = {
    dots: true,
    infinite: displayImages.length > 1,
    speed: 400,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplaySpeed: 3000,
    cssEase: 'linear',
    arrows: false,
    autoplay: true,
    appendDots: (dots) => <ul className="m-0"> {dots} </ul>,
  };

  return (
    <div
      className="
        absolute
        w-[calc(100%-15px)]
        md:w-[calc(100%-36px)]
      "
    >
      <Slider {...settings}>
        {displayImages.map((image, index) => (
          <div key={index} className="h-[220px] sm:h-[260px] md:h-[306px] w-full">
            <img
              src={image}
              alt={`Slide ${index}`}
              className="object-cover h-full w-full rounded-lg"
            />
          </div>
        ))}
      </Slider>

      {/* Edit Button */}
      <div
        className="absolute z-10 top-2 md:top-3 right-2 text-gray-600 hover:bg-gray-50 cursor-pointer"
        onClick={togglePopup}
      >
        <Icon className="w-8 h-8 md:w-10 md:h-10" name="Edit" />
      </div>
    </div>
  );
};

export default ProfileImageSlider;