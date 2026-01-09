import { FaStar, FaRegStar, FaStarHalfAlt } from 'react-icons/fa';

const StarRating = ({ rating, size = 16 }) => {
  const value = Number(rating) || 0;

  const fullStars = Math.floor(value);
  const hasHalfStar = value - fullStars >= 0.25 && value - fullStars < 0.75;
  const shouldRoundUp = value - fullStars >= 0.75;

  const finalFullStars = shouldRoundUp ? fullStars + 1 : fullStars;
  const halfStar = shouldRoundUp ? false : hasHalfStar;

  const emptyStars = 5 - finalFullStars - (halfStar ? 1 : 0);

  return (
    <div className="flex items-center">
      {[...Array(finalFullStars)].map((_, i) => (
        <FaStar key={`full-${i}`} size={size} className="text-teal-primary mr-1" />
      ))}

      {halfStar && <FaStarHalfAlt size={size} className="text-teal-primary mr-1" />}

      {[...Array(emptyStars)].map((_, i) => (
        <FaRegStar key={`empty-${i}`} size={size} className="text-white mr-1" />
      ))}
    </div>
  );
};

export default StarRating;
