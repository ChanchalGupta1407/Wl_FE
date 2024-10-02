import React, { useState, useEffect } from 'react';
import axios from '../axiosConfig';
import { toast } from 'react-toastify';

function RestaurantTimings() {

    const [restaurantData, setRestaurantData] = useState({
        opening_time: '',
        closing_time: '',
        status: 'Closed'
    });

    useEffect(() => {
        const fetchRestaurantData = async () => {
            try {
                const response = await axios.get('/api/auth/user');
                console.log(response.data);
                setRestaurantData(response.data);
            } catch (err) {
                console.log(err.message);
            }
        };
        fetchRestaurantData();
    }, []);

    const handleUpdate = async () => {
        if (restaurantData.status === 'Open' && (!restaurantData.opening_time || !restaurantData.closing_time)) {
            toast.warning("Please fill in both Opening Time and Closing Time before updating.");
            return;
        }
        try {
            const response = await axios.put('/api/restaurant/update-timing', {
                id: restaurantData._id,
                opening_time: restaurantData.opening_time,
                closing_time: restaurantData.closing_time,
                status: restaurantData.status
            });
            toast.success("Timings Updated successfully");
            setRestaurantData(response.data.data);
        } catch (err) {
            console.error(err);
        }
    };
    console.log("gfhgfhjfhfh");
    return (
        <div className='mb-14'>
            <div className="space-y-4">
                <h2 className="text-3xl text-center font-bold mb-8">Welcome to Restaurant Dashboard</h2>
            </div>
        </div>
    );
}

export default RestaurantTimings;
