import { FaStar, FaRegStar } from "react-icons/fa";

const StarRating = ({ rating }) => {
  const stars = Array.from({ length: 5 }, (v, i) => i < rating);

  return (
    <div>
      <div className="flex text-yellow-500 text-xl mb-2">
        {stars.map((isFilled, index) => (
          <p key={index}>
            {isFilled ? (
              <FaStar className="mr-1" />
            ) : (
              <FaRegStar className="mr-1" />
            )}
          </p>
        ))}
      </div>
    </div>
  );
};

export default StarRating;
