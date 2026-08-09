import React, { useRef } from 'react';
import { IoChevronBack, IoChevronForward } from 'react-icons/io5';

const ScrollableTabs = ({
  items,
  activeItem,
  onItemClick,
  getLabel = (item) => item,
  getKey = (item) => item,
  getButtonClassName,
  getButtonStyle,
  scrollAmount = 200,
  containerClassName = 'relative flex items-center flex-1 min-w-0',
  showScrollButtons = true,
}) => {
  const scrollRef = useRef(null);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className={containerClassName}>
      {showScrollButtons && (
        <button
          onClick={scrollLeft}
          className="absolute left-0 z-10 p-1.5 m-1 bg-white rounded-full shadow-md text-gray-600 hover:text-[#20B08E] hover:bg-gray-50 border border-gray-100 transition-all focus:outline-none hidden sm:flex"
          aria-label="Scroll left"
        >
          <IoChevronBack size={18} />
        </button>
      )}

      <div
        ref={scrollRef}
        className={`flex gap-2 overflow-x-auto pb-2 scrollbar-hide w-full scroll-smooth items-center ${showScrollButtons ? 'sm:px-8' : ''}`}
      >
        {items.map((item) => (
          <button
            key={getKey(item)}
            onClick={() => onItemClick(item)}
            className={
              getButtonClassName
                ? getButtonClassName(item, activeItem === item)
                : `px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-all duration-300 ${
                    activeItem === item
                      ? 'bg-gradient-to-r from-[#20B08E] to-[#128a6d] text-white shadow-lg shadow-[#20B08E]/20'
                      : 'bg-white/50 backdrop-blur-md text-gray-600 border border-white/60 hover:border-[#20B08E] hover:text-[#20B08E] hover:bg-white/80'
                  }`
            }
            style={getButtonStyle ? getButtonStyle(item, activeItem === item) : {}}
          >
            {getLabel(item)}
          </button>
        ))}
      </div>

      {showScrollButtons && (
        <button
          onClick={scrollRight}
          className="absolute right-0 z-10 p-1.5 m-1 bg-white rounded-full shadow-md text-gray-600 hover:text-[#20B08E] hover:bg-gray-50 border border-gray-100 transition-all focus:outline-none hidden sm:flex"
          aria-label="Scroll right"
        >
          <IoChevronForward size={18} />
        </button>
      )}
    </div>
  );
};

export default ScrollableTabs;
