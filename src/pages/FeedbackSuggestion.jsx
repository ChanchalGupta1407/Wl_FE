import React, { useEffect, useState } from "react";
import { getCurrentDate } from "../utils/helperFunctions";
import BasicDatePicker from "../components/DatePicker";
import Select from "react-select";
import {
  ratingDropdownOptions,
  personDropdownOptions,
} from "../../public/dummydata";
import Feedbackcard from "../features/Restaurant Manager/Feedback/Feedbackcard";
import { useGetRestaurantFeedbackQuery } from "../services/Restaurant Manager/Feedbacks/apiFeedback";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const FeedbackSuggestion = () => {
  const {
    data: Feedback,
    error,
    isLoading,
  } = useGetRestaurantFeedbackQuery("670e0a41d53976dc471fc1f1");
  console.log(Feedback);

  const [fromDate, setFromDate] = useState(getCurrentDate());
  const [toDate, setToDate] = useState(getCurrentDate());

  const restaurantStoreData = useSelector((store) => store.restaurantData.user);
  const navigate = useNavigate();

  useEffect(() => {
    if (!restaurantStoreData || !window.localStorage.getItem("token")) {
      navigate("/error"); // Redirect to home page if user is not signed in
    }
  }, [restaurantStoreData, navigate]);

  if (error) {
    return (
      <h1 className="text-center TableRow text-base">
        Error fetching feedback
      </h1>
    );
  }

  const feedbackArray = Feedback && Feedback.data ? Feedback.data : [];

  const handleFromDate = (date) => setFromDate(date);
  const handleToDate = (date) => setToDate(date);

  const customStyles = {
    control: (provided) => ({
      ...provided,
      height: "34px",
      minHeight: "34px",
      marginTop: "5px",
    }),
  };

  if (isLoading) {
    const loading = (
      <div className="h-screen w-full flex justify-center items-center">
        <div>
          <img src="https://res.cloudinary.com/dpifecav9/image/upload/v1730179401/loading_eiuxlx.gif" />
        </div>
      </div>
    );

    return loading;
  }

  return (
    <>
      <div className="sticky top-0 z-40 bg-white shadow-xl border-b-1 border-t-2 border-r-2 pb-4">
        <h2 className="text-3xl text-black text-center font-bold pt-3 mb-4">
          Feedback & Suggestions
        </h2>
      </div>

      <div className="flex justify-center items-center min-h-screen px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl w-full max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4">
            <div className=" flex flex-col">
              <div className="Button font-bold">From</div>
              <div className="z-20">
                <BasicDatePicker date={fromDate} setDate={handleFromDate} />
              </div>
            </div>

            <div className=" flex flex-col">
              <div className="Button font-bold">To</div>
              <div className=" z-20">
                <BasicDatePicker date={toDate} setDate={handleToDate} />
              </div>
            </div>

            <div className=" flex flex-col">
              <div className="Button font-bold">Rating</div>
              <div className="w-full  z-20">
                <Select options={ratingDropdownOptions} styles={customStyles} />
              </div>
            </div>

            <div className=" flex flex-col">
              <div className="Button font-bold">Person</div>
              <div className="w-full z-20">
                <Select options={personDropdownOptions} styles={customStyles} />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-6 p-4">
            {feedbackArray.map((feedback, index) => (
              <Feedbackcard
                key={index}
                photo={
                  feedback.photo ||
                  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1Gu7C3R_fPf1CRmF64GxHMeGq_S8h-5z1uUpvMzVWYDmlzm0Xpuuvltjjk2znYOHYVkM&usqp=CAU"
                }
                name={feedback.userId.name} // Assuming userId as a placeholder for name
                rating={feedback.rating}
                bookingId={feedback._id} // Use _id instead of bookingId
                suggestions={feedback.feedbackText}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default FeedbackSuggestion;
