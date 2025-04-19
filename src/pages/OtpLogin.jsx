import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ArrowLeft } from "@mui/icons-material";
import AuthLayout from "../components/AuthLayout";

const OtpLogin = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const navigate = useNavigate();

  const handleSendOtp = (e) => {
    e.preventDefault();

    if (!phoneNumber) {
      toast.error("Please enter your phone number");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setOtpSent(true);
      toast.success("OTP Sent!");
    }, 1500);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (!otp.every((digit) => digit) || otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);

      toast.success("You've been successfully logged in.");
      navigate("/dashboard");
    }, 1500);
  };

  const handleBackToLogin = () => {
    navigate("/sign-in");
  };

  const handleChangeOtp = (index) => (e) => {
    const newOtp = otp.map((digit, i) =>
      i === index ? e.target.value : digit
    );
    setOtp(newOtp);

    // Move focus to the next input field if the current one is filled
    if (e.target.value && index < otp.length - 1) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  return (
    <AuthLayout
      title={otpSent ? "Enter Verification Code" : "Login with OTP"}
      subtitle={
        otpSent
          ? `We've sent a code to ${phoneNumber}`
          : "We'll send you a one-time code to your phone number"
      }
    >
      {!otpSent ? (
        <motion.form
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          onSubmit={handleSendOtp}
          className="space-y-6"
        >
          <label htmlFor="phoneNumber" className="block text-m font-bold">
            Phone Number
          </label>
          <input
            type="tel"
            placeholder="Phone Number"
            name="phoneNumber"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="mt-0 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            required
          />

          <button
            type="submit"
            className="button w-full text-white py-2 bg-teal-600 hover:bg-teal-700 rounded-lg text-lg font-semibold transition-transform duration-300 ease-in-out"
            disabled={isLoading}
          >
            {isLoading ? "Sending..." : "Send Verification Code"}
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={handleBackToLogin}
              className="inline-flex items-center text-sm text-primary hover:text-secondary"
            >
              <ArrowLeft size={16} className="mr-1" />
              Back to login
            </button>
          </div>
        </motion.form>
      ) : (
        <motion.form
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onSubmit={handleVerifyOtp}
          className="space-y-6"
        >
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 text-center">
              Verification Code
            </label>
            <div className="flex justify-center mb-6">
              <div className="flex gap-2 w-full mx-auto justify-center">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={handleChangeOtp(index)}
                    className="w-10 h-10 text-center border border-gray-400 rounded focus:outline-none focus:border-blue-500"
                    required
                  />
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="button w-full text-white py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-lg font-semibold transition-transform duration-300 ease-in-out"
            disabled={isLoading}
          >
            {isLoading ? "Verifying..." : "Verify & Login"}
          </button>

          <div className="text-center space-y-4">
            <p className="text-sm text-gray-600">
              Didn't receive code?{" "}
              <button
                type="button"
                className="font-medium text-primary hover:text-secondary transition-colors"
                onClick={() => {
                  toast({
                    title: "OTP Resent!",
                    description:
                      "We've sent a new verification code to your phone number.",
                  });
                }}
              >
                Resend
              </button>
            </p>

            <button
              type="button"
              onClick={() => setOtpSent(false)}
              className="inline-flex items-center text-sm text-primary hover:text-secondary"
            >
              <ArrowLeft size={16} className="mr-1" />
              Change phone number
            </button>
          </div>
        </motion.form>
      )}
      <ToastContainer />
    </AuthLayout>
  );
};

export default OtpLogin;
