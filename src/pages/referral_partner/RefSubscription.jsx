import React, { useState } from "react";
import PricingCard from "../../components/ref partner/PricingCard";
import { useGetAllSubscriptionsQuery } from "../../services/ReferralPartner/Subscriptions/apiSubscription";

const RefSubscription = () => {
    const [selectedPlan, setSelectedPlan] = useState(null);
    const { data: plans } = useGetAllSubscriptionsQuery();

    // const plans = [
    //     {
    //         id: 1,
    //         name: "Starter",
    //         price: "₹199",
    //         duration: "/ Per Month",
    //         features: [
    //             { text: "Sample Text Here", included: true },
    //             { text: "Other Text Here", included: false },
    //             { text: "Other Text Here", included: false },
    //             { text: "Other Text Here", included: false },
    //         ],
    //     },
    //     {
    //         id: 2,
    //         name: "Standard",
    //         price: "₹249",
    //         duration: "/ 3 Months",
    //         popular: true,
    //         features: [
    //             { text: "Sample Text Here", included: true },
    //             { text: "Sample Text Here", included: true },
    //             { text: "Sample Text Here", included: true },
    //             { text: "Other Text Here", included: false },
    //         ],
    //     },
    //     {
    //         id: 3,
    //         name: "Premium",
    //         price: "₹999",
    //         duration: "/ Per Year",
    //         features: [
    //             { text: "Sample Text Here", included: true },
    //             { text: "Sample Text Here", included: true },
    //             { text: "Sample Text Here", included: true },
    //             { text: "Sample Text Here", included: true },
    //         ],
    //     },
    // ];

    return (
        <div className="bg-slate-100 min-h-screen m-4 md:mx-6 md:my-8">
            <div className="flex flex-col md:flex-row md:justify-between">
                <div className="w-full md:w-[60%] mb-4 md:mb-8 md:mt-28 mt-2">
                    <div className="text-teal-700 font-[520px] text-[2rem] md:text-[2.1rem] xl:text-[3.2rem] mb-10 ml-5 ">
                        Executive Access Unlock Exclusive WorkLeisure Benefits
                    </div>
                    <div className="text-gray-600 text-[1rem] xl:text-[1.5rem] md:text-[1.3rem] font-[480px] ml-5">
                        Gain priority access to premium features that seamlessly blend work and leisure
                    </div>
                </div>
                <div className="md:-mt-6 md:mb-8 w-full md:w-auto flex justify-center">
                    <img src="./../../src/assets/Sub.jpeg" alt="WorkLeisure" className="w-full md:w-[800px] h-auto" />
                </div>

            </div>
            <div className="flex flex-col items-center p-4 space-y-8 md:space-y-0 md:space-x-6 md:flex-row justify-center">
                {plans.map((plan) => (
                    <PricingCard
                        key={plan.subscription_id}
                        plan={plan}
                        isSelected={selectedPlan === plan.subscription_id}
                        onSelect={() => setSelectedPlan(plan.subscription_id)}
                    />
                ))}
            </div>
        </div>
    );
};

export default RefSubscription;
