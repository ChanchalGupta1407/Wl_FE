import React from "react";
import ReferralTable from "../../components/ref partner/ReferralTable";
import { useNavigate } from "react-router-dom";

const Referrals = () => {
    const navigate = useNavigate();
    return (
        <div className=''>
            <div className='w-full flex justify-center bg-white text-2xl font-bold p-4 mb-3 '>
                <div>
                    Your Referrals
                </div>
            </div>
            <div>
                <button onClick={() => navigate("/referral_partner/addEntity")}>
                    Add Entity
                </button>
            </div>
        </div>
    );
}

export default Referrals