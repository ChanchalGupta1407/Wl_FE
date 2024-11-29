import React from "react";

const RefWallet = () => {
  const transactions = [
    {
      id: 1,
      restaurantName: "Restaurane Name",
      date: "Date",
      time: "Time",
      amount: "Amount",
      paymentMethod: "Payment method",
      status: "COMPLETED",
      statusColor: "text-green-500 hover:bg-green-500 hover:text-white",
    },
    {
      id: 1,
      restaurantName: "Restaurane Name",
      date: "Date",
      time: "Time",
      amount: "Amount",
      paymentMethod: "Payment method",
      status: "DECLINED",
      statusColor: "text-red-500 hover:bg-red-500 hover:text-white",
    },
    {
      id: 1,
      restaurantName: "Restaurane Name",
      date: "Date",
      time: "Time",
      amount: "Amount",
      paymentMethod: "Payment method",
      status: "PENDING",
      statusColor: "text-yellow-500 hover:bg-yellow-500 hover:text-white",
    },
  ];

  const cards = [
    {
      id: 1,
      src: "https://www.visa.co.in/dam/VCOM/regional/ap/india/global-elements/images/in-visa-gold-card-498x280.png",
      alt: "Card 1",
    },
    {
      id: 2,
      src: "https://www.visa.co.in/dam/VCOM/regional/ap/india/global-elements/images/in-visa-gold-card-498x280.png",
      alt: "Card 2",
    },
    {
      id: 3,
      src: "https://www.visa.co.in/dam/VCOM/regional/ap/india/global-elements/images/in-visa-gold-card-498x280.png",
      alt: "Card 3",
    },
    {
      id: 4,
      src: "https://www.visa.co.in/dam/VCOM/regional/ap/india/global-elements/images/in-visa-gold-card-498x280.png",
      alt: "Card 4",
    },
  ];

  return (
    <div className="p-4 md:p-8 flex justify-center">
      <div className="max-w-6xl mx-auto w-full">
        <div className="mb-4 md:text-left text-center">
          <h1 className="text-xl md:text-2xl font-bold">USER NAME</h1>
          <p className="text-gray-500 text-sm md:text-base">Wallet History</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 background p-4 rounded-xl">
          <div className="lg:col-span-3 bg-white p-4 rounded-lg shadow">
            <div className="flex flex-col md:flex-row justify-between items-center md:items-center">
              <h2 className="text-lg font-semibold mb-2 md:mb-2 ml-4">
                My Cards
              </h2>
              <button className="mb-2 md:mb-2 px-4 py-2 bg-black text-white rounded-lg font-normal">
                + Add Bank Details
              </button>
            </div>

            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              {cards.map((card) => (
                <img
                  key={card.id}
                  src={card.src}
                  alt={card.alt}
                  className="w-60 h-auto rounded-lg"
                />
              ))}
            </div>

            <div className="mt-8 bg-white p-4 rounded-lg shadow">
              <h2 className="text-lg font-semibold mb-4 md:text-left text-center">
                Transaction History
              </h2>
              <div className="space-y-4">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex flex-wrap md:flex-nowrap justify-between items-center border-2 rounded-xl p-2 border-teal-600 bg-gray-100"
                  >
                    <p className="w-full md:w-auto text-center md:text-left">
                      {transaction.restaurantName}
                    </p>
                    <p className="w-full md:w-auto text-center md:text-left">
                      {transaction.date}
                      <br />
                      {transaction.time}
                    </p>
                    <p className="w-full md:w-auto text-center md:text-left">
                      {transaction.amount}
                    </p>
                    <p className="w-full md:w-auto text-center md:text-left">
                      {transaction.paymentMethod}
                    </p>
                    <button
                      className={`font-semibold bg-white border-2 rounded-xl p-2 w-full md:w-auto ${transaction.statusColor}`}
                    >
                      {transaction.status}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-lg space-y-4">
            <div className="border-2 border-teal-500 rounded-lg">
              <h3 className="text-gray-500 text-sm p-14 bg-white rounded-lg text-center">
                WALLET BALANCE
              </h3>
            </div>
            <div className="border-2 border-teal-500 rounded-lg">
              <h3 className="text-gray-500 text-sm p-14 bg-white rounded-lg text-center">
                TOTAL EXPENSES
              </h3>
            </div>
            <div className="border-2 border-teal-500 rounded-lg ">
              <h3 className="text-gray-500 text-sm p-14 bg-white rounded-lg text-center">
                REFERRAL EARNINGS
              </h3>
            </div>
            <div className="border-2 border-teal-500 rounded-lg">
              <h3 className="text-gray-500 text-sm h-64 w-68 bg-white rounded-lg text-center"></h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RefWallet;
