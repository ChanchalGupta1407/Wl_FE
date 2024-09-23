import React from 'react'

const Notifications = ({ status, rejectHandler, acceptHandler }) => {
  return (
    <div className="absolute right-0 sm:right-3 mt-20 sm:w-[45vh] w-[30vh] bg-white shadow-lg border border-gray-300  rounded-lg p-4  max-h-[75vh] overflow-y-auto z-40">
      <ul>
        <li className="bg-gray-100 shadow-md rounded-lg p-4 mb-4">
          {status ? (
            <div className="text-center text-lg font-semibold">
              {status}
            </div>
          ) : (
            <><div className='flex justify-between'>
              <div>
                <div className='flex justify-start'>
                  <div className='border-2 border-black rounded-[50%] w-8 h-auto mb-2'><img src="./../../public/profile-user.png" /></div>
                  <div className='ml-4 font-semibold '>Joey Tribanni</div>
                </div>
                <div className='text-gray-800'>
                  <span className='font-semibold text-black'> Table :</span> 21
                </div>
                <div className='text-gray-800'>
                  <span className='font-semibold text-black'> Pax :</span> 6
                </div>
                <div className='text-gray-800'>
                  <span className='font-semibold text-black'> Time :</span> 11:00 am - 03:00 pm
                </div>
              </div>
              <div className="flex flex-col h-[70%] justify-around align-middle">
                <div>
                  <div className="flex-grow-[7] flex items-center justify-center h-[4.5rem] text-4xl font-semibold">
                    26
                  </div>
                  <div className="flex-grow-[3] flex items-center justify-center text-xl font-medium">
                    feb
                  </div>
                </div>
              </div>
            </div>
              <div className='flex justify-end mt-3 '>
                <div className="flex justify-between space-x-2">
                  <button
                    className="bg-green-600 hover:bg-green-800 text-white font-bold py-1 px-4 rounded"
                    onClick={acceptHandler}
                  >
                    ✓
                  </button>
                  <button
                    className="bg-red-600 hover:bg-red-800 text-white font-bold py-1 px-4 rounded"
                    onClick={rejectHandler}
                  >
                    ✗
                  </button>
                </div>
              </div>
            </>
          )}
        </li>
        <li className="bg-gray-100 shadow-md rounded-lg p-4 mb-4">
         
            <><div className='flex justify-between'>
              <div>
                <div className='flex justify-start'>
                  <div className='border-2 border-black rounded-[50%] w-8 h-auto mb-2'><img src="./../../public/profile-user.png" /></div>
                  <div className='ml-4 font-semibold '>Joey Tribanni</div>
                </div>
                <div className='text-gray-800'>
                  <span className='font-semibold text-black'> Table :</span> 21
                </div>
                <div className='text-gray-800'>
                  <span className='font-semibold text-black'> Pax :</span> 6
                </div>
                <div className='text-gray-800'>
                  <span className='font-semibold text-black'> Time :</span> 11:00 am - 03:00 pm
                </div>
              </div>
              <div className="flex flex-col h-[70%] justify-around align-middle">
                <div>
                  <div className="flex-grow-[7] flex items-center justify-center h-[4.5rem] text-4xl font-semibold">
                    26
                  </div>
                  <div className="flex-grow-[3] flex items-center justify-center text-xl font-medium">
                    feb
                  </div>
                </div>
              </div>
            </div>
              <div className='flex justify-end mt-3 '>
                <div className="flex justify-between space-x-2">
                  <button
                    className="bg-green-600 hover:bg-green-800 text-white font-bold py-1 px-4 rounded"
                    onClick={acceptHandler}
                  >
                    ✓
                  </button>
                  <button
                    className="bg-red-600 hover:bg-red-800 text-white font-bold py-1 px-4 rounded"
                    onClick={rejectHandler}
                  >
                    ✗
                  </button>
                </div>
              </div>
            </>
        </li>
        <li className="bg-gray-100 shadow-md rounded-lg p-4 mb-4">
          <div className='flex justify-between'>
            <div>
              <div className='flex justify-start'>
                <div className='border-2 border-black rounded-[50%] w-8 h-auto mb-2'><img src="./../../public/profile-user.png" /></div>
                <div className='ml-4 font-semibold '>Joey Tribanni</div>
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Table :</span> 21
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Pax :</span> 6
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Time :</span> 11:00 am - 03:00 pm
              </div>
            </div>
            <div className="flex flex-col h-[70%] justify-around align-middle">
              <div>
                <div className="flex-grow-[7] flex items-center justify-center h-[4.5rem] text-4xl font-semibold">
                  26
                </div>
                <div className="flex-grow-[3] flex items-center justify-center text-xl font-medium">
                  feb
                </div>
              </div>
            </div>
          </div>
          <div className='flex justify-end mt-3 '>
            <div className="flex justify-between space-x-2">
              <button
                className="bg-green-600 hover:bg-green-800 text-white font-bold py-1 px-4 rounded"
                onClick={acceptHandler}
              >
                ✓
              </button>
              <button
                className="bg-red-600 hover:bg-red-800 text-white font-bold py-1 px-4 rounded"
                onClick={rejectHandler}
              >
                ✗
              </button>
            </div>
          </div>

        </li>
        <li className="bg-gray-100 shadow-md rounded-lg p-4 mb-4">
          <div className='flex justify-between'>
            <div>
              <div className='flex justify-start'>
                <div className='border-2 border-black rounded-[50%] w-8 h-auto mb-2'><img src="./../../public/profile-user.png" /></div>
                <div className='ml-4 font-semibold '>Joey Tribanni</div>
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Table :</span> 21
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Pax :</span> 6
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Time :</span> 11:00 am - 03:00 pm
              </div>
            </div>
            <div className="flex flex-col h-[70%] justify-around align-middle">
              <div>
                <div className="flex-grow-[7] flex items-center justify-center h-[4.5rem] text-4xl font-semibold">
                  26
                </div>
                <div className="flex-grow-[3] flex items-center justify-center text-xl font-medium">
                  feb
                </div>
              </div>
            </div>
          </div>
          <div className='flex justify-end mt-3 '>
            <div className="flex justify-between space-x-2">
              <button
                className="bg-green-600 hover:bg-green-800 text-white font-bold py-1 px-4 rounded"
                onClick={acceptHandler}
              >
                ✓
              </button>
              <button
                className="bg-red-600 hover:bg-red-800 text-white font-bold py-1 px-4 rounded"
                onClick={rejectHandler}
              >
                ✗
              </button>
            </div>
          </div>

        </li>
        <li className="bg-gray-100 shadow-md rounded-lg p-4 mb-4">
          <div className='flex justify-between'>
            <div>
              <div className='flex justify-start'>
                <div className='border-2 border-black rounded-[50%] w-8 h-auto mb-2'><img src="./../../public/profile-user.png" /></div>
                <div className='ml-4 font-semibold '>Joey Tribanni</div>
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Table :</span> 21
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Pax :</span> 6
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Time :</span> 11:00 am - 03:00 pm
              </div>
            </div>
            <div className="flex flex-col h-[70%] justify-around align-middle">
              <div>
                <div className="flex-grow-[7] flex items-center justify-center h-[4.5rem] text-4xl font-semibold">
                  26
                </div>
                <div className="flex-grow-[3] flex items-center justify-center text-xl font-medium">
                  feb
                </div>
              </div>
            </div>
          </div>
          <div className='flex justify-end mt-3 '>
            <div className="flex justify-between space-x-2">
              <button
                className="bg-green-600 hover:bg-green-800 text-white font-bold py-1 px-4 rounded"
                onClick={acceptHandler}
              >
                ✓
              </button>
              <button
                className="bg-red-600 hover:bg-red-800 text-white font-bold py-1 px-4 rounded"
                onClick={rejectHandler}
              >
                ✗
              </button>
            </div>
          </div>

        </li>
        <li className="bg-gray-100 shadow-md rounded-lg p-4 mb-4">
          <div className='flex justify-between'>
            <div>
              <div className='flex justify-start'>
                <div className='border-2 border-black rounded-[50%] w-8 h-auto mb-2'><img src="./../../public/profile-user.png" /></div>
                <div className='ml-4 font-semibold '>Joey Tribanni</div>
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Table :</span> 21
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Pax :</span> 6
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Time :</span> 11:00 am - 03:00 pm
              </div>
            </div>
            <div className="flex flex-col h-[70%] justify-around align-middle">
              <div>
                <div className="flex-grow-[7] flex items-center justify-center h-[4.5rem] text-4xl font-semibold">
                  26
                </div>
                <div className="flex-grow-[3] flex items-center justify-center text-xl font-medium">
                  feb
                </div>
              </div>
            </div>
          </div>
          <div className='flex justify-end mt-3 '>
            <div className="flex justify-between space-x-2">
              <button
                className="bg-green-600 hover:bg-green-800 text-white font-bold py-1 px-4 rounded"
                onClick={acceptHandler}
              >
                ✓
              </button>
              <button
                className="bg-red-600 hover:bg-red-800 text-white font-bold py-1 px-4 rounded"
                onClick={rejectHandler}
              >
                ✗
              </button>
            </div>
          </div>

        </li>
        <li className="bg-gray-100 shadow-md rounded-lg p-4 mb-4">
          <div className='flex justify-between'>
            <div>
              <div className='flex justify-start'>
                <div className='border-2 border-black rounded-[50%] w-8 h-auto mb-2'><img src="./../../public/profile-user.png" /></div>
                <div className='ml-4 font-semibold '>Joey Tribanni</div>
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Table :</span> 21
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Pax :</span> 6
              </div>
              <div className='text-gray-800'>
                <span className='font-semibold text-black'> Time :</span> 11:00 am - 03:00 pm
              </div>
            </div>
            <div className="flex flex-col h-[70%] justify-around align-middle">
              <div>
                <div className="flex-grow-[7] flex items-center justify-center h-[4.5rem] text-4xl font-semibold">
                  26
                </div>
                <div className="flex-grow-[3] flex items-center justify-center text-xl font-medium">
                  feb
                </div>
              </div>
            </div>
          </div>
          <div className='flex justify-end mt-3 '>
            <div className="flex justify-between space-x-2">
              <button
                className="bg-green-600 hover:bg-green-800 text-white font-bold py-1 px-4 rounded"
                onClick={acceptHandler}
              >
                ✓
              </button>
              <button
                className="bg-red-600 hover:bg-red-800 text-white font-bold py-1 px-4 rounded"
                onClick={rejectHandler}
              >
                ✗
              </button>
            </div>
          </div>

        </li>
      </ul>
    </div>
  )
}

export default Notifications;
