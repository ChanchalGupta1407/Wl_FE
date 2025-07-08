import React from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import DonutChart from "./DonutChart";
import CreditScoreChart from "./CreditScoreChart";
import BookingStatusChart from "./BookingStatusChart";
import BookingTypeChart from "./BookingTypeChart";
import { FcCancel } from "react-icons/fc";
import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";

function BookingOverview() {
  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Entity Booking Overview" />
      <Link
        to="/admin/Reservations"
        className="flex items-center gap-2 text-sm text-teal-700 hover:underline px-6 mt-2 py-1"
      >
        <FiArrowLeft className="text-lg" />
        <span>Back</span>
      </Link>
      <div className=" bg-gray-50 px-2 py-4 md:p-6">
        <div className="">
          <div className="space-y-8">
            {/* Contact Information Card */}
            <div className="bg-white border-[0.5px] rounded-[20px] border-gray-200 p-5">
              <div className="grid md:grid-cols-1 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-[#000000CC] w-16">
                      Name
                    </span>
                    <span className="text-[#00000099]">Ram</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {/* <CiMail className="w-4 h-4 text-gray-500" /> */}
                    <span className="font-medium text-[#000000CC] w-16">
                      Email
                    </span>
                    <span className="text-[#00000099]">Ram@gmail.com</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* <FiPhoneCall className="w-4 h-4 text-gray-500" /> */}
                    <span className="font-medium text-[#000000CC] w-16">
                      Contact
                    </span>
                    <span className="text-[#00000099]">9988776655</span>
                  </div>
                  <div className="flex items-start gap-3">
                    {/* <FaMapPin className="w-4 h-4 text-gray-500 mt-1" /> */}
                    <span className="font-medium text-[#000000CC] w-16">
                      Address
                    </span>
                    <span className="text-[#00000099]">
                      Garden Theatre, Smriti Van, Jawahar Lal Nehru Marg,
                      <br />
                      Jhalana Doongri, Jaipur, Rajasthan 302017
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="min-h-screen bg-gray-50 px-6">
        <div className="max-w-7xl mx-auto">
          {/* First Row - Pie Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <BookingStatusChart />
            <BookingTypeChart />
          </div>

          {/* Second Row - Donut Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <DonutChart
              title="Total Amount"
              value="54,000.00"
              currency={true}
              primaryLabel="Total Amount"
              primaryPercentage={65}
              secondaryLabel="Investments"
              secondaryPercentage={35}
              primaryColor="#04865F"
              secondaryColor="#DCFCE7"
              icon={<span>₹</span>}
            />
            <DonutChart
              title="Cancel Booking"
              value="200"
              primaryLabel="Total Booking"
              primaryPercentage={65}
              secondaryLabel="Cancel"
              secondaryPercentage={35}
              primaryColor="#04865F"
              secondaryColor="#E88686"
              icon={<FcCancel />}
            />
          </div>

          {/* Third Row - Time and Booking Hours */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <DonutChart
              title="Extended Time"
              value="3"
              valueUnit=" Hours"
              primaryLabel="Total Hours"
              primaryPercentage={100}
              secondaryLabel="Extended"
              secondaryPercentage={65}
              primaryColor="#059669"
              secondaryColor="#fef3c7"
              icon={
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              }
            />
            <DonutChart
              title="Total Booking Hours"
              value="24"
              primaryLabel="Total Hours"
              primaryPercentage={100}
              secondaryLabel=""
              secondaryPercentage={65}
              primaryColor="#059669"
              secondaryColor="#8884D8"
              icon={<FcCancel />}
            />
          </div>

          {/* Fourth Row - Credit Score */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CreditScoreChart />
            <div className="hidden lg:block"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingOverview;
