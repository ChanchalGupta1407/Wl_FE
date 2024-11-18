import React from "react";
import ReferralTable from "../../components/ref partner/ReferralTable";

const Referrals = () => {
    return (
        <div className=''>
            <div className='w-full flex justify-center bg-white text-2xl font-bold p-4 mb-3 '>
                <div>
                    Your Referrals
                </div>
            </div>
            <div className='m-3'>
                <div className='w-full flex justify-start mb-2'>
                    <button class="relative inline-flex items-center justify-center p-0.5 mb-2 me-2 overflow-hidden text-sm font-medium text-gray-900 rounded-lg group bg-gradient-to-br from-green-400 to-blue-600 group-hover:from-green-400 group-hover:to-blue-600 hover:text-white dark:text-white focus:ring-4 focus:outline-none focus:ring-green-200 dark:focus:ring-green-800">
                        <span class="relative px-5 py-2.5 transition-all ease-in duration-75 hover:text-white text-md font-bold text-teal-600 bg-white dark:bg-gray-900 rounded-md group-hover:bg-opacity-0">
                            Refer an Entity <span className='font-bold text-lg'>+</span>
                        </span>
                    </button>
                </div>
                <div className=''>
                    <div className='w-[70%]'>
                        <ReferralTable />
                    </div>
                    <div>

                    </div>
                </div>
            </div>

        </div>
    );
}

export default Referrals