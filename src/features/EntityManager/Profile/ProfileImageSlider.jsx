import React from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import Icon from '../../../components/Icon/Icon';

const ProfileImageSlider = ({ images, togglePopup }) => {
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
    appendDots: (dots) => <ul style={{ margin: '0px' }}> {dots} </ul>,
  };

  return (
    <div className="absolute " style={{ width: 'calc(100% - 35px)' }}>
      <Slider {...settings}>
        {displayImages.map((image, index) => (
          <div key={index} className="h-[306px] w-[100px]">
            <img
              src={image}
              className="object-cover overflow-hidden h-full w-full"
              alt={`Slide ${index}`}
            />
          </div>
        ))}
      </Slider>
      <div
        className="absolute z-10 top-3 right-2 text-gray-500 hover:text-gray-700 cursor-pointer"
        onClick={togglePopup}
      >
        <Icon name = "Edit" className= "w-10 h-10"  />
      </div>
    </div>
  );
};

export default ProfileImageSlider;
