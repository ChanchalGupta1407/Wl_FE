import StartUpHeader from "../../../components/StartUpHeader";
import { FaRegCheckSquare, FaWifi } from "react-icons/fa";
import { MdLocalDrink, MdLocalOffer, MdCoffee, MdAcUnit } from "react-icons/md";
import { FaPlug } from "react-icons/fa";
import { useState } from "react";
const StartUpSubscription = () => {
  const [showUpgradePopup, setShowUpgradePopup] = useState(false);
  const plans = [
    {
      name: "Standard",
      price: "₹ 1050",
      features: [true, true, false, false, true, true],
    },
    {
      name: "Economic",
      price: "₹ 1450",
      recommended: true,
      features: [true, true, true, true, false, true],
    },
    {
      name: "Advance",
      price: "₹ 1850",
      features: [true, true, false, false, true, true],
    },
  ];
  const features = [
    { label: "Free Wi-Fi", icon: <FaWifi /> },
    { label: "200ml Mineral Water Bottle", icon: <MdLocalDrink /> },
    { label: "10% discount on additional days", icon: <MdLocalOffer /> },
    { label: "Free Hot Coffee", icon: <MdCoffee /> },
    { label: "Free AC", icon: <MdAcUnit /> },
    { label: "Charging Plug", icon: <FaPlug /> },
  ];
  const currentPlan = "Standard";
  const upgradePlan = "Economic Plan";
  const currentPrice = 1050;
  const upgradePrice = 1450;
  const discountedPrice = 450;
  return (
    <>
      <StartUpHeader title="Subscription" />
      <div className="p-4 bg-gray-100 min-h-screen">
        <div className="flex justify-center md:justify-end mb-4">
          <button
            onClick={() => setShowUpgradePopup(true)}
            className="bg-teal-600 text-white px-4 py-1.5 rounded-lg text-base"
          >
            Upgrade Now ➝
          </button>
        </div>
        <div className="bg-white rounded-lg border border-black overflow-auto">
          <table className="w-full text-sm text-center border-collapse min-w-[640px] sm:min-w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-black">
                <th className="py-3 px-4 text-left border-r border-black">
                  <div className="flex items-center gap-2">
                    <FaRegCheckSquare className="text-lg" />
                    <span className="whitespace-nowrap">Startups</span>
                  </div>
                </th>
                {plans.map((plan, index) => (
                  <th
                    key={plan.name}
                    className="py-3 px-4 sm:px-6 text-center text-gray-900 font-semibold border-r border-black"
                  >
                    <div className="whitespace-nowrap">{plan.name}</div>
                    {plan.recommended && (
                      <div className="text-xs text-gray-500">(Recommended)</div>
                    )}
                    <div className="font-medium mt-3">{plan.price}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {features.map((feature, rowIndex) => (
                <tr key={feature.label} className="border-b border-black">
                  <td className="py-3 px-4 text-left border-r border-black">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{feature.icon}</span>
                      <span className="whitespace-nowrap">{feature.label}</span>
                    </div>
                  </td>
                  {plans.map((plan, colIndex) => (
                    <td
                      key={colIndex}
                      className="py-3 px-4 text-center border-r border-black"
                    >
                      {plan.features[rowIndex] ? (
                        <span className="font-bold text-xl">✓</span>
                      ) : (
                        <span className="text-xl font-bold">…</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-black">
                <td className="border-r border-black"></td>
                {plans.map((plan, index) => (
                  <td
                    key={plan.name}
                    className="py-4 text-center border-r border-black"
                  >
                    <button className="text-base bg-teal-600 text-white px-2 lg:px-6 py-1.5 rounded-lg">
                      Join Now ➝
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        {showUpgradePopup && (
          <div className="fixed inset-0  flex items-center justify-center pt-0 z-50">
            <div className="bg-white rounded-lg border border-teal-600 shadow-lg w-[90%] max-w-2xl p-4 relative">
              <button
                className="absolute top-8 left-3 text-base font-medium  hover:underline"
                onClick={() => setShowUpgradePopup(false)}
              >
                ← Back
              </button>
              <h2 className="text-2xl font-semibold text-center mb-4">
                Upgrade to get more out of <br /> your subscription
              </h2>
              <div className="border border-gray-700 rounded-md p-4 mb-0">
                {features.map((feature, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center py-2 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span>{feature.icon}</span>
                      <span>{feature.label}</span>
                    </div>
                    <span className="text-lg font-bold pr-16">✓</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center gap-8 mt-2">
                <div className="flex-1 border border-gray-700 rounded-xl p-3 px-4">
                  <div className="text-sm ">CURRENT PLAN</div>
                  <div className=" text-sm">{currentPlan}</div>
                  <div className="text-sm">₹ {currentPrice}/Month</div>
                </div>
                <div className="flex-1 p-[2px] rounded-xl bg-gradient-to-r from-[#047E5B] to-[#E67E22A6]">
                  <div className="bg-white rounded-xl p-3 px-4">
                    <div className="text-sm font-medium">UPGRADE TO</div>
                    <div className="text-sm font-medium">{upgradePlan}</div>
                    <div className="text-sm">₹ {upgradePrice}/Month</div>
                  </div>
                </div>
              </div>
              <div className="flex justify-center gap-12 items-center mt-3">
                <div className="text-left">
                  <div className="text-lg font-bold">Your pay</div>
                  <div className="text-sm font-medium">
                    ₹ {discountedPrice}{" "}
                    <span className="line-through text-sm text-gray-500 ml-2">
                      ₹ {upgradePrice}
                    </span>
                  </div>
                </div>
                <button className="bg-teal-700 text-white px-12 py-2 rounded-lg">
                  Save ➝
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
export default StartUpSubscription;
