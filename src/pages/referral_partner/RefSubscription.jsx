// import { useEffect, useState } from "react";
// import PricingCard from "../../components/ref partner/PricingCard";
// import {
//   useGetAllSubscriptionsQuery,
//   useSelectSubscriptionMutation,
// } from "../../services/ReferralPartner/Subscriptions/apiSubscription";
// import ConfirmationModal from "../../components/ConfirmationModal";
// import {
//   useCheckoutMutation,
//   useGetKeyQuery,
// } from "../../services/Payment/apiPayment";
// import { useNavigate } from "react-router-dom";
// import { useGetCurrentUserDetailsQuery } from "../../services/Current User/apiCurrentUser";

// const RefSubscription = () => {
//   const [selectedPlan, setSelectedPlan] = useState(null);
//   const { data: plans } = useGetAllSubscriptionsQuery();
//   const [optPlan] = useSelectSubscriptionMutation();
//   const [confirmOpen, setConfirmOpen] = useState(false);
//   const currentUserObj = JSON.parse(localStorage.getItem("User_Data")) || {};
//   const currentUser = currentUserObj.data?.user || {};
//   const { data: currentuser } = useGetCurrentUserDetailsQuery();
//   const navigate = useNavigate();

//   const currentUserDataName =
//     currentuser && currentuser.data.user.subscription
//       ? currentuser.data.user.subscription
//       : {};

//   async function getKey() {
//     try {
//       const response = await fetch(
//         "https://entity-be.workleisure.in/api/getkey"
//       );
//       const data = await response.json();
//       return data.key;
//     } catch (error) {
//       console.error("Error fetching key:", error);
//       throw error;
//     }
//   }

//   async function checkout(amount) {
//     try {
//       const response = await fetch(
//         "https://entity-be.workleisure.in/api/checkout",
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({ amount }),
//         }
//       );

//       const data = await response.json();
//       return data.order;
//     } catch (error) {
//       console.error("Error during checkout:", error);
//       throw error;
//     }
//   }

//   const paymentVerification = async (
//     razorpay_payment_id,
//     razorpay_order_id,
//     razorpay_signature
//   ) => {
//     try {
//       const response = await fetch(
//         "https://entity-be.workleisure.in/api/paymentverification",
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({
//             razorpay_payment_id,
//             razorpay_order_id,
//             razorpay_signature,
//           }),
//         }
//       );

//       const data = await response.json();
//       return data;
//     } catch (error) {
//       console.error("Error during payment verification:", error);
//       throw error;
//     }
//   };

//   const handlerFunc = async (response) => {
//     try {
//       const result = await paymentVerification(
//         response.razorpay_payment_id,
//         response.razorpay_order_id,
//         response.razorpay_signature
//       );

//       console.log(result);

//       if (result && result.success) {
//         await optPlan(selectedPlan._id); // Call mutation here
//         console.log("Subscription updated successfully!");
//         window.location.href = `https://workleisure.in/payment_success?reference=${result.payment_id}`;
//       } else {
//         window.alert("Some error occurred while processing your payment!");
//         navigate("/referral_partner/dashboard");
//       }
//     } catch (error) {
//       console.error("Error in payment handler:", error);
//       window.alert("Payment verification failed!");
//     }
//   };

//   const checkoutHandler = async (amount, description) => {
//     try {
//       const key = await getKey();

//       const order = await checkout(amount);

//       const options = {
//         key,
//         amount: order.amount,
//         currency: "INR",
//         name: "Workleisure",
//         description: description,
//         image: "https://workleisure.in/assets/Logo-z4eEEvHP.png",
//         order_id: order.id,
//         callback_url:
//           "https://entity-be.workleisure.in/api/paymentverification",
//         handler: handlerFunc,
//         prefill: {
//           name: currentUser.name,
//           email: currentUser.email,
//           contact: currentUser.contact_no,
//         },
//         notes: {
//           address: "Razorpay Corporate Office",
//         },
//         theme: {
//           color: "#36B6AA",
//         },
//       };
//       const razor = new window.Razorpay(options);
//       razor.open();
//     } catch (err) {
//       window.alert("Some error occured while creating your order !");
//       console.log(err);
//     }
//   };

//   const closeConfirmationModel = () => {
//     setConfirmOpen(false);
//   };

//   const openConfirmationModel = () => {
//     setConfirmOpen(true);
//   };

//   const handleClick = () => {
//     openConfirmationModel();
//   };

//   const handleConfirm = async (plan) => {
//     await checkoutHandler(
//       plan.price,
//       `Referral Partner Subscription Plan - ${plan.planType}`
//     );
//     closeConfirmationModel();
//   };

//   return (
//     <div className="bg-slate-100 min-h-screen m-4 md:mx-6 md:my-8">
//       <div className="flex flex-col  md:justify-between">
//         <div className="w-full md:w-[60%] mb-4 md:mb-8">
//           <div className="text-teal-700 font-[520px] text-[2rem] md:text-[2.1rem] xl:text-[3.2rem] mb-10 ml-5 ">
//             Executive Access Unlock Exclusive WorkLeisure Benefits
//           </div>
//           <div className="text-gray-600 text-[1rem] xl:text-[1.5rem] md:text-[1.3rem] font-[480px] ml-5">
//             Gain priority access to premium features that seamlessly blend work
//             and leisure
//           </div>
//         </div>
//         <div className="md:-mt-6 md:mb-8 w-full md:w-auto flex justify-center">
//           <img
//             src="https://workleisure-entity-fe.s3.ap-south-1.amazonaws.com/Sub.jpeg"
//             alt="WorkLeisure"
//             className="w-full md:w-[800px] h-auto"
//           />
//         </div>
//       </div>
//       <div className="flex flex-col items-center p-4 space-y-8 md:space-y-0 md:space-x-6 md:flex-row justify-center">
//         {plans &&
//           plans.map((plan) => (
//             <PricingCard
//               key={plan._id}
//               plan={plan}
//               isSelected={selectedPlan && selectedPlan._id === plan._id}
//               onSelect={() => setSelectedPlan(plan)}
//               confirm={handleClick}
//               currentUserDetails={currentUserDataName}
//             />
//           ))}
//       </div>
//       {confirmOpen && (
//         <ConfirmationModal
//           isOpen={confirmOpen}
//           onClose={closeConfirmationModel}
//           onConfirm={() => handleConfirm(selectedPlan)}
//           text={
//             "Are your sure you want to update your existing subscription plan?"
//           }
//         />
//       )}
//     </div>
//   );
// };

// export default RefSubscription;



import React, { useState } from 'react'
import Subscription from '../../components/Subscription'

import {
  FiCheck,
  FiWifi,
  FiCoffee,
  FiDroplet,
  FiTag,
  FiZap,
  FiMonitor,
  FiX,
  FiArrowLeft,
} from "react-icons/fi";

function RefSubscription() {
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
     const features = [
        {
          icon: FiWifi,
          text: "Free Wi-Fi",
          standard: true,
          economic: true,
          advance: true,
        },
        {
          icon: FiDroplet,
          text: "200ml Mineral Water Bottle",
          standard: true,
          economic: true,
          advance: true,
        },
        {
          icon: FiTag,
          text: "10% discount on additional days",
          standard: false,
          economic: true,
          advance: false,
        },
        {
          icon: FiCoffee,
          text: "Free Hot Coffee",
          standard: false,
          economic: true,
          advance: false,
        },
        {
          icon: FiMonitor,
          text: "Free AC",
          standard: true,
          economic: true,
          advance: true,
        },
        {
          icon: FiZap,
          text: "Charging Plug",
          standard: true,
          economic: true,
          advance: true,
        },
      ];
    
  
  return (
    <div className=' p-6'>
    <div className="flex justify-end mb-8">
          <button
            onClick={() => setShowUpgradeModal(true)}
            className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
          >
            Upgrade Now
            <span>→</span>
          </button>
        </div>
      <Subscription/>
       {showUpgradeModal && (
              <div className="fixed inset-0 bg-[#121112c9] flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-lg max-w-xl w-full p-6 relative">
                  {/* Modal Header */}
                  <div className="flex items-center gap-3 mb-6">
                    <button
                      onClick={() => setShowUpgradeModal(false)}
                      className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
                    >
                      <FiArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                  </div>
      
                  <h2 className="text-xl font-semibold text-center mb-6">
                    Upgrade to get more out of
                    <br />
                    your subscription
                  </h2>
      
                  {/* Features in Modal */}
                  <div className="space-y-3 mb-6 bg-gray-50 rounded-lg p-4">
                    {features.map((feature, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <feature.icon className="w-4 h-4 text-teal-600" />
                          <span className="text-sm">{feature.text}</span>
                        </div>
                        <FiCheck className="w-4 h-4 text-teal-600" />
                      </div>
                    ))}
                  </div>
      
                  {/* Current Plan and Upgrade Options */}
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="border rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">CURRENT PLAN</p>
                      <p className="font-semibold">Standard</p>
                      <p className="text-sm text-gray-600">₹ 1050/Month</p>
                    </div>
                    <div className="border-2 border-teal-500 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">UPGRADE TO</p>
                      <p className="font-semibold">Economic Plan</p>
                      <p className="text-sm text-gray-600">₹ 1450/Month</p>
                    </div>
                  </div>
      
                  {/* Payment Summary */}
                  <div className="text-center mb-6">
                    <p className="text-lg font-semibold">Your pay</p>
                    <p className="text-xl font-bold">
                      ₹ 450 <span className="text-gray-400 line-through">₹ 1450</span>
                    </p>
                  </div>
      
                  {/* Action Button */}
                  <button className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors">
                    Button text
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}
    </div>
  )
}

export default RefSubscription
