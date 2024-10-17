import React from 'react'
import { useNavigate } from 'react-router-dom'

const SaveAndNextButton = ({ label, navigationHandler, type }) => {
    const navigate = useNavigate();
    return (
        <div className="flex justify-end">
            <button
                type={type}
                onClick={navigationHandler}
                className=" py-3 px-6 bg-red-800 text-white rounded-md font-semibold text-lg shadow-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-600 transition-all"
            >
                {label}
            </button>
        </div>
    )
}

export default SaveAndNextButton
