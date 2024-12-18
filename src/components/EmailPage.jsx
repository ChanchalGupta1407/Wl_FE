import React from "react";
import { useNavigate } from "react-router-dom";

const EmailPage = () => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/signin");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen sidebar-background px-6">
      <div className="bg-white  shadow-lg max-w-sm w-full text-center bg-opacity-90 backdrop-blur-md p-10 rounded-lg   border-2 border-teal-600 hover:border-teal-400 hover:shadow-black hover:shadow-2xl">
        <div className="flex justify-center mb-6">
          <img
            src="https://play-lh.googleusercontent.com/jdfjniOVoMjAi7hhwn4HwtgaiDlf9QRuiOdCjFlmegGyj1F4xCftDYDZFmRWN5ZYg-A"
            alt="Email Illustration"
            className="w-32 h-32"
          />
        </div>

        <h1 className="text-2xl font-bold  mb-4">
          Check your mail
        </h1>
        <p className=" mb-6">
          Please check your email. We have sent you an email that contains a
          link to reset your password.
        </p>

        <button
          className="w-full button text-white py-3 rounded-lg font-semibold shadow-md  transition"
          onClick={handleClick}
        >
          Back to Login
        </button>

        <p className="mt-6 text-gray-500 text-sm">
          Did not receive the email?{" "}
          <span className="text-color font-medium hover:underline cursor-pointer">
            Check your spam filter
          </span>{" "}
          or try another email address.
        </p>
      </div>
    </div>
  );
};

export default EmailPage;
