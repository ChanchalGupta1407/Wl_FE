import React from "react";

const PricingCard = ({ plan, isSelected, onSelect }) => {
    return (
        <div
            className={`relative flex flex-col w-72 max-w-xs max-h-[500px] rounded-xl shadow-xl transition-all duration-300 cursor-pointer
      ${isSelected ? "shadow-3xl md:scale-110 -translate-y-2 shadow-gray-500" : "hover:shadow-md hover:-translate-y-1"} 
      sm:w-80 md:w-96 lg:w-96 xl:w-72`}
            onClick={onSelect}
        >
            {/* Header Section */}
            <div className="bg-[#20b08e] text-white p-4 rounded-t-xl">
                <h3 className={`text-xl font-bold ${isSelected ? "text-white" : "text-black"}`}>{plan.name}</h3>
                {plan.popular && (
                    <div className="absolute top-4 right-4 px-2 py-1 bg-black text-white text-xs rounded-md">
                        POPULAR
                    </div>
                )}

                {/* Price Section */}
                <div className="mt-4 p-4 text-center">
                    <div className={`text-5xl font-bold ${isSelected ? "text-white" : "text-gray-900"}`}>
                        {plan.price}
                    </div>
                    <div className={`text-sm font-medium  ${isSelected ? "text-white" : "text-gray-900"}`}>{plan.duration}</div>
                </div>

                {/* Button */}
                <button
                    className={`mt-4 py-2 text-lg font-semibold rounded-md w-full 
        ${isSelected ? "bg-white text-gray-900" : "bg-teal-800 text-white hover:bg-teal-700"}`}
                >
                    Buy Now
                </button>
            </div>

            {/* Feature List */}
            <ul className="mt-4 p-4 space-y-6 text-gray-600">
                {plan.features.map((feature, index) => (
                    <li
                        key={index}
                        className={`flex items-center ${feature.included ? "text-teal-600" : "text-red-600"}`}
                    >
                        {feature.included ? "✔" : "✘"} <span className="ml-2">{feature.text}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default PricingCard;
