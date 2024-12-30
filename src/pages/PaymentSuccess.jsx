import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';

const PaymentSuccess = ({ paymentId }) => {
    const navigate = useNavigate();
    const searchQuery = useSearchParams()[0];
    const { width, height } = useWindowSize();

    const referenceNum = searchQuery.get("reference");


    return (
        <div className='h-screen w-full bg-slate-100'>
            <Confetti width={width} height={height} numberOfPieces={500} />
            <div className="flex flex-col justify-center mx-auto border-slate-600 border-2 items-center w-full h-full">
                <div className='bg-white p-8 rounded-2xl bg-opacity-70 shadow-2xl w-64 sm:w-96 z-10'>
                    <div className=''>
                        <img
                            src="https://workleisure.in/assets/Logo-z4eEEvHP.png"
                            alt="Company Logo"
                            className="w-28 h-28 mb-6 mx-auto sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-48 lg:h-48"
                        />
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-center text-green-600">Payment Successful</h1>
                    <div className="text-base sm:text-lg mb-4 sm:mb-6 flex justify-center text-center">
                        <p><strong>Payment ID:</strong> {referenceNum}</p>
                    </div>
                    <div className='flex justify-center'>
                        <button
                            className="px-4 sm:px-6 py-2 bg-teal-500 text-white rounded hover:bg-teal-600 transition"
                            onClick={() => navigate('/referral_partner/dashboard')}
                        >
                            Go Back To Dashboard
                        </button>
                    </div>

                </div>

            </div>

        </div>
    );
};

export default PaymentSuccess;