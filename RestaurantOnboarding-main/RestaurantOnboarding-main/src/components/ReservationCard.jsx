import React from 'react'

const ReservationCard = () => {
  return (
    <div className="bg-gray-100 shadow-md rounded-lg p-4 mb-4">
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
                  <span className='font-semibold text-black'> Persons :</span> 6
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
              
            </div>
  )
}

export default ReservationCard;
