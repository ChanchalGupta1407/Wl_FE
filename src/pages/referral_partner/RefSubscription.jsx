import { useEffect, useState } from "react";
import PricingCard from "../../components/ref partner/PricingCard";
import { useGetAllSubscriptionsQuery, useSelectSubscriptionMutation } from "../../services/ReferralPartner/Subscriptions/apiSubscription";
import ConfirmationModal from "../../components/ConfirmationModal";
import { useCheckoutMutation, useGetKeyQuery } from "../../services/Payment/apiPayment";
import { useNavigate } from "react-router-dom";

const RefSubscription = () => {
    const [selectedPlan, setSelectedPlan] = useState(null);
    const { data: plans } = useGetAllSubscriptionsQuery();
    const [optPlan] = useSelectSubscriptionMutation();
    const [confirmOpen, setConfirmOpen] = useState(false);
    const currentUserObj = JSON.parse(localStorage.getItem("User_Data"));
    const currentUser = currentUserObj.data.user;
    const navigate = useNavigate();

    async function getKey() {
        try {
            const response = await fetch('https://restaurant-be.workleisure.in/api/getkey');
            const data = await response.json();
            return data.key;
        } catch (error) {
            console.error('Error fetching key:', error);
            throw error;
        }
    }

    async function checkout(amount) {
        try {
            const response = await fetch('https://restaurant-be.workleisure.in/api/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ amount })
            });

            const data = await response.json();
            return data.order;
        } catch (error) {
            console.error('Error during checkout:', error);
            throw error;
        }
    }

    const paymentVerification = async (razorpay_payment_id, razorpay_order_id, razorpay_signature) => {

        try {
            const response = await fetch('https://restaurant-be.workleisure.in/api/paymentverification', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ razorpay_payment_id, razorpay_order_id, razorpay_signature })
            });

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error during payment verification:', error);
            throw error;
        }
    }

    const handlerFunc = async (response) => {
        // alert(response.razorpay_payment_id);
        // alert(response.razorpay_order_id);
        // alert(response.razorpay_signature)
        // console.log(response);
        const result = await paymentVerification(response.razorpay_payment_id, response.razorpay_order_id, response.razorpay_signature);

        console.log(result);

        if (result && result.success) {
            window.location.href = `https://workleisure.in/payment_success?reference=${result.payment_id}`;
        } else {
            window.alert("Some error occured while processing your payment !");
            navigate('/referral_partner/dashboard');
        }
    };

    const checkoutHandler = async (amount, description) => {

        // console.log(description, amount)
        try {
            const key = await getKey();

            const order = await checkout(amount);

            const options = {
                key,
                amount: order.amount,
                currency: "INR",
                name: "Workleisure",
                description: description,
                image: "https://workleisure.in/assets/Logo-z4eEEvHP.png",
                order_id: order.id,
                callback_url: "https://restaurant-be.workleisure.in/api/paymentverification",
                handler: handlerFunc,
                prefill: {
                    name: currentUser.name,
                    email: currentUser.email,
                    contact: currentUser.contact_no
                },
                notes: {
                    "address": "Razorpay Corporate Office"
                },
                theme: {
                    "color": "#36B6AA"
                }
            };
            const razor = new window.Razorpay(options);
            razor.open();
        } catch (err) {
            window.alert("Some error occured while creating your order !");
            console.log(err);
        }
    }


    const closeConfirmationModel = () => {
        setConfirmOpen(false);
    };

    const openConfirmationModel = () => {
        setConfirmOpen(true);
    };

    const handleClick = () => {
        openConfirmationModel();
    }

    const handleConfirm = async (plan) => {
        // console.log(plan);
        // optPlan(selectedPlan);

        const paymentStatus = await checkoutHandler(plan.price, `Referral Partner Subscription Plan - ${plan.planName}`);
        if (paymentStatus && paymentStatus.success) {
            "Payment Successfull";
            optPlan(plan._id);
        }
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
                        isSelected={selectedPlan && selectedPlan._id === plan._id}
                        onSelect={() => setSelectedPlan(plan)}
                        confirm={handleClick}

                    />
                ))}
            </div>
            {confirmOpen && <ConfirmationModal isOpen={confirmOpen} onClose={closeConfirmationModel} onConfirm={() => handleConfirm(selectedPlan)} text={"Are your sure you want to update your existing subscription plan?"} />}

        </div>
    );
};

export default RefSubscription;
