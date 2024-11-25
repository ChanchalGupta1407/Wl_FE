import React from "react";

const RefWallet = () => {
  return (
    <div className="p-4 md:p-8 flex justify-center ">
      <div className="max-w-6xl mx-auto ">
        <div className="mb-4 text-center">
          <h1 className="text-2xl font-bold">USER NAME</h1>
          <p className="text-gray-500">Wallet History</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 background p-4 rounded-xl">
          <div className="lg:col-span-3 bg-white p-4 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">My Cards</h2>
            <div className="flex flex-wrap gap-4">
              <img
                src="https://www.visa.co.in/dam/VCOM/regional/ap/india/global-elements/images/in-visa-gold-card-498x280.png"
                alt="Card 1"
                class="w-60 h-auto rounded-lg "
              />
              <img
                src="https://www.visa.co.in/dam/VCOM/regional/ap/india/global-elements/images/in-visa-gold-card-498x280.png"
                alt="Card 1"
                class="w-60 h-auto rounded-lg "
              />
              <img
                src="https://www.visa.co.in/dam/VCOM/regional/ap/india/global-elements/images/in-visa-gold-card-498x280.png"
                alt="Card 1"
                class="w-60 h-auto rounded-lg "
              />
            </div>
            <button className="mt-4 px-4 py-2 bg-black text-white rounded-lg">
              Add Bank Details
            </button>

            <div className="mt-8 bg-white p-4 rounded-lg shadow">
              <h2 className="text-lg font-semibold mb-4">
                Transaction History
              </h2>
              <div className="space-y-4 ">
                <div className="flex justify-between items-center border-2 rounded-xl p-2 border-teal-600 bg-gray-200 ">
                  <p className="text-gray-500">Restaurant Name</p>
                  <p className="text-gray-500">Date Time</p>
                  <p className="text-gray-500">Amount</p>
                  <p className="text-gray-500">Payment Method</p>
                  <button className="text-green-500 font-semibold bg-white border-2 rounded-xl p-2 ">
                    COMPLETED
                  </button>
                </div>
                <div className="flex justify-between items-center border-2 rounded-xl p-2 border-teal-600 bg-gray-200 ">
                  <p className="text-gray-500">Restaurant Name</p>
                  <p className="text-gray-500">Date Time</p>
                  <p className="text-gray-500">Amount</p>
                  <p className="text-gray-500">Payment Method</p>
                  <button className="text-red-500 font-semibold  bg-white border-2 rounded-xl p-2">
                    DECLINED
                  </button>
                </div>
                <div className="flex justify-between items-center border-2 rounded-xl p-2 border-teal-600 bg-gray-200 ">
                  <p className="text-gray-500">Restaurant Name</p>
                  <p className="text-gray-500">Date Time</p>
                  <p className="text-gray-500">Amount</p>
                  <p className="text-gray-500">Payment Method</p>
                  <button className="text-yellow-500 font-semibold  bg-white border-2 rounded-xl p-2">
                    PENDING
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Wallet Info */}
          <div className="bg-white p-4 rounded-lg shadow space-y-4">
            <div className="border-2 border-teal-500 rounded-lg">
              <h3 className="text-gray-500 text-sm p-14 ">WALLET BALANCE</h3>
              {/* <p className="text-xl font-bold">$500</p> */}
            </div>
            <div className="border-2 border-teal-500 rounded-lg">
              <h3 className="text-gray-500 text-sm p-14">TOTAL EXPENSES</h3>
              {/* <p className="text-xl font-bold">$300</p> */}
            </div>
            <div className="border-2 border-teal-500 rounded-lg">
              <h3 className="text-gray-500 text-sm p-14">REFERRAL EARNINGS</h3>
              {/* <p className="text-xl font-bold">$200</p> */}
            </div>
            <div className="border-2 border-teal-500 rounded-lg">
              <h3 className="text-gray-500 text-sm p-14"></h3>
              {/* <p className="text-xl font-bold">$200</p> */}
            </div>
          </div>
        </div>

        
      </div>
    </div>
  );
};

export default RefWallet;
