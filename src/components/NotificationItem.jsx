import { useState } from "react";

const NotificationItem = ({ name, table, persons, time, date, month, imgSrc }) => {
    const [status, setStatus] = useState(null); // Local state for each notification
  
    const handleAccept = () => {
      setStatus('Accepted');
    };
  
    const handleReject = () => {
      setStatus('Rejected');
    };
  
    return (
      <li className="bg-gray-100 shadow-md rounded-lg p-4 mb-4">
        {status ? (
          <div className="text-center text-lg font-semibold">{status}</div>
        ) : (
          <>
            <div className="flex justify-between">
              <div>
                <div className="flex justify-start">
                  <div className="border-black rounded-[50%] md:w-8 h-auto md:mb-2 w-6 mb-2">
                    <img src={imgSrc} alt="profile" />
                  </div>
                  <div className="md:ml-4 font-semibold ml-2 md:text-lg text-sm ">{name}</div>
                </div>
                <div className="text-gray-800">
                  <span className="font-semibold text-black ">Table:</span> {table}
                </div>
                <div className="text-gray-800">
                  <span className="font-semibold text-black">Persons:</span> {persons}
                </div>
                <div className="text-gray-800">
                  <span className="font-semibold text-black">Time:</span> {time}
                </div>
              </div>
              <div className="flex flex-col h-[70%] justify-around align-middle">
                <div>
                  <div className="flex-grow-[7] flex items-center justify-center md:h-[4.5rem] md:text-4xl font-semibold h-[3.5rem] text-2xl">
                    {date}
                  </div>
                  <div className="flex-grow-[3] flex items-center justify-center text-xl font-medium">
                    {month}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-3">
              <div className="flex justify-between space-x-2">
                <button
                  className="bg-green-600 hover:bg-green-800 text-white font-bold py-[1px] px-4 h-[26px] md:h-auto md:py-1 md:px-4 rounded"
                  onClick={handleAccept}
                >
                  ✓
                </button>
                <button
                  className="bg-teal-500 hover:bg-[#20B08E] text-white font-boldpy-[1px] px-4 h-[26px] md:h-auto md:py-1 md:px-4 rounded"
                  onClick={handleReject}
                >
                  ✗
                </button>
              </div>
            </div>
          </>
        )}
      </li>
    );
  };
  
  export default NotificationItem;