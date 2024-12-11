const PricingCard = ({ plan, isSelected, onSelect }) => {
    return (
        <div
            className={`relative flex flex-col w-64 bg-white max-h-[500px] rounded-xl shadow-xl transition-all duration-300 cursor-pointer
      ${isSelected ? "shadow-3xl md:scale-110 -translate-y-2 shadow-gray-500" : "hover:shadow-md hover:-translate-y-1"} 
       xl:w-72`}
            onClick={onSelect}
        >
            {/* Header Section */}
            <div className="background text-white p-4 rounded-t-xl">
                <h3 className={`text-xl md:text-2xl font-bold ${isSelected ? "text-white" : "text-black"}`}>
                    {plan.planName}
                </h3>
                {plan.planName === "Basic" && (
                    <div className="absolute top-4 right-4 px-2 py-1 bg-black text-white text-xs md:text-sm rounded-md">
                        Recommended
                    </div>
                )}

                {/* Price Section */}
                <div className="mt-4 p-4 text-center">
                    <div className={`text-5xl md:text-6xl font-bold ${isSelected ? "text-white" : "text-gray-900"}`}>
                        {plan.price}
                    </div>
                    <div className={`text-sm md:text-base font-medium ${isSelected ? "text-white" : "text-gray-900"}`}>
                        / {plan.duration} month(s)
                    </div>
                </div>

                {/* Button */}
                <button
                    className={`mt-4 py-2 text-lg md:text-xl font-semibold rounded-md w-full 
        ${isSelected ? "bg-white text-color " : "button border-2 border-white"}`}
                >
                    Buy Now
                </button>
            </div>

            {/* Feature List */}
            <ul className="mt-4 p-4 space-y-3 text-gray-600 ">
                {plan.benefits.map((feature, index) => (
                    <li
                        key={index}
                        className={`flex items-center text-sm md:text-base text-color`}
                    >
                        {"✔"} <span className="ml-2">{feature}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default PricingCard;
