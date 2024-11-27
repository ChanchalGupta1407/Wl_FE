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
        <div className="flex justify-center items-center min-h-screen">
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
