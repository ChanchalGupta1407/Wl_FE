import { FaStar, FaRegStar } from 'react-icons/fa';

const StarRating = ({ rating, size = 16 }) => {
  const normalizedRating = Number(rating) || 0;
  const filledStars = Math.floor(normalizedRating);

  const stars = Array.from({ length: 5 }, (_, i) => i < filledStars);

  return (
    <div className="flex">
      {stars.map((isFilled, index) => (
        <span key={index} className="mr-1">
          {isFilled ? (
            <FaStar size={size} className="text-teal-primary" />
          ) : (
            <FaRegStar size={size} className="text-gray" />
          )}
        </span>
      ))}
    </div>
  );
};

export default StarRating;
