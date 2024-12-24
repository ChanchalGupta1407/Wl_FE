import { useEffect, useState } from "react";
import PricingCard from "../../components/ref partner/PricingCard";
import { useGetAllSubscriptionsQuery, useSelectSubscriptionMutation } from "../../services/ReferralPartner/Subscriptions/apiSubscription";
import ConfirmationModal from "../../components/ConfirmationModal";

const RefSubscription = () => {
    const [selectedPlan, setSelectedPlan] = useState(null);
    const { data: plans } = useGetAllSubscriptionsQuery();
    const [optPlan] = useSelectSubscriptionMutation();
    const [confirmOpen, setConfirmOpen] = useState(false);

    const closeConfirmationModel = () => {
        setConfirmOpen(false);
    };

    const openConfirmationModel = () => {
        setConfirmOpen(true);
    };

    const handleClick = () => {
        openConfirmationModel();
    }

    const handleConfirm = () => {
        optPlan(selectedPlan);
        closeConfirmationModel();
    }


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
                <img src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/Sub.jpeg" alt="WorkLeisure" className="w-full md:w-[800px] h-auto" />
                </div>

            </div>
            <div className="flex flex-col items-center p-4 space-y-8 md:space-y-0 md:space-x-6 md:flex-row justify-center">
                {plans && plans.map((plan) => (
                    <PricingCard
                        key={plan._id}
                        plan={plan}
                        isSelected={selectedPlan === plan._id}
                        onSelect={() => setSelectedPlan(plan._id)}
                        confirm={handleClick}

                    />
                ))}
            </div>
            {confirmOpen && <ConfirmationModal isOpen={confirmOpen} onClose={closeConfirmationModel} onConfirm={handleConfirm} text={"Are your sure you want to update your existing subscription plan?"} />}

        </div>
    );
};

export default RefSubscription;
