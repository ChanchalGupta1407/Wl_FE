import React, { useState } from "react";
import PricingCard from "../../components/ref partner/PricingCard";

const RefSubscription = () => {
    const [selectedPlan, setSelectedPlan] = useState(null);

    const plans = [
        {
            id: 1,
            name: "Starter",
            price: "₹199",
            duration: "/ Per Month",
            features: [
                { text: "Sample Text Here", included: true },
                { text: "Other Text Here", included: false },
                { text: "Other Text Here", included: false },
                { text: "Other Text Here", included: false },
            ],
        },
        {
            id: 2,
            name: "Standard",
            price: "₹249",
            duration: "/ 3 Months",
            popular: true,
            features: [
                { text: "Sample Text Here", included: true },
                { text: "Sample Text Here", included: true },
                { text: "Sample Text Here", included: true },
                { text: "Other Text Here", included: false },
            ],
        },
        {
            id: 3,
            name: "Premium",
            price: "₹999",
            duration: "/ Per Year",
            features: [
                { text: "Sample Text Here", included: true },
                { text: "Sample Text Here", included: true },
                { text: "Sample Text Here", included: true },
                { text: "Sample Text Here", included: true },
            ],
        },
    ];

    return (
        <div className="bg-slate-100 min-h-screen m-4 md:mx-6 md:my-8">
            <div className="md:flex md:justify-between">
                <div className="md:w-[60%] mb-4 md:mb-8">
                    <div className="text-teal-700 font-[520px] text-[2rem] md:text-[2.4rem] xl:text-[3.5rem] mb-4 text-center md:text-left">
                        Unlock Endless Opportunities For Your Restaurant With Our Workleisure Subscription
                    </div>
                    <div className="text-gray-600 text-[1rem] xl:text-[1.5rem] font-[480px] text-center md:text-left">
                        join a growing network of restaurants redefining the dining experience for
                        professional and leisure seekers
                    </div>
                </div>
                <div className="md:-mt-6 mb-4 md:mb-8">
                    <img src="./../../public/chef.png">
                    </img>
                </div>
                <div>

                </div>
            </div>
            <div className="flex flex-col items-center p-4 space-y-8 md:space-y-0 md:space-x-6 md:flex-row justify-center mt-6">
                {plans.map((plan) => (
                    <PricingCard
                        key={plan.id}
                        plan={plan}
                        isSelected={selectedPlan === plan.id}
                        onSelect={() => setSelectedPlan(plan.id)}
                    />
                ))}
            </div>
        </div>
    );
};

export default RefSubscription;
