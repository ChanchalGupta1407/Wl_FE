import { Link } from "react-router-dom";
import { useState } from "react";
import {
  FiArrowLeft,
  FiHome,
  FiPhone,
  FiPhoneCall,
  FiZap,
} from "react-icons/fi";
import { CiMail } from "react-icons/ci";

import { FaHome, FaMapPin } from "react-icons/fa";
import AdminPortalHeader from "../../../components/AdminPortalHeader";

const ReferralEntityDetail = () => {
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedSpaces, setSelectedSpaces] = useState([]);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
  };

  const toggleSpace = (space) => {
    setSelectedSpaces((prev) =>
      prev.includes(space) ? prev.filter((s) => s !== space) : [...prev, space]
    );
  };

  const handleReject = () => {
    setShowRejectModal(true);
  };

  const handleCloseModal = () => {
    setShowRejectModal(false);
    setRejectReason("");
  };

  const handleSubmitReject = (e) => {
    e.preventDefault();
    // Handle the reject reason here (e.g., send to API)
    setShowRejectModal(false);
    setRejectReason("");
  };

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Referral Entity Detail" />
      <Link
        to="/admin/referralManagement"
        className="flex items-center gap-2 text-sm text-teal-700 hover:underline px-6 mt-2 py-1"
      >
        <FiArrowLeft className="text-lg" />
        <span>Back</span>
      </Link>

      <div className="bg-white px-2 py-4 md:p-6">
        <div className="border-[0.5px] rounded-[20px] border-gray-200 p-5">
          {/* Contact Information */}
          <div className="mb-8">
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

          {/* Space Categories */}
          <div className="mb-8">
            <div className="grid grid-cols-2 md:grid-cols-8 gap-4">
              {[
                {
                  name: "Meeting Room",
                  image:
                    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=150&h=100&fit=crop",
                },
                {
                  name: "Cafeteria",
                  image:
                    "https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=150&h=100&fit=crop",
                },
                {
                  name: "Cafe",
                  image:
                    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=150&h=100&fit=crop",
                },
                {
                  name: "Food",
                  image:
                    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=150&h=100&fit=crop",
                },
              ].map((space) => (
                <div key={space.name} className="text-center">
                  <div className="relative mb-2">
                    <img
                      src={space.image}
                      alt={space.name}
                      className="w-full h-20 object-cover rounded-lg"
                    />
                  </div>
                  <span className="text-sm text-gray-700">{space.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Amenities
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                "Free Wi-Fi",
                "Free Coffee",
                "Parking Facilities",
                "24/7 Access",
                "Wheel Chair",
                "Charging Plug",
                "Mineral Water",
                "Meeting Room",
                "Restroom",
              ].map((amenity) => (
                <label
                  key={amenity}
                  className="flex items-center space-x-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedAmenities.includes(amenity)}
                    onChange={() => toggleAmenity(amenity)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Space Types */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Space Types
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                "Meeting Room",
                "Cafeteria",
                "Cafe",
                "Food",
                "Types 4",
                "Types 5",
              ].map((space) => (
                <label
                  key={space}
                  className="flex items-center space-x-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedSpaces.includes(space)}
                    onChange={() => toggleSpace(space)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{space}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-end items-center mt-8">
          <button
            className="px-4 py-2 font-semibold text-[#EA0E42] border-2 border-gray-200 bg-white hover:border-gray-300 rounded-[5px]"
            onClick={handleReject}
          >
            Reject
          </button>
          <button className="px-4 py-2 font-semibold text-[#047857] border-2 border-gray-200 bg-white hover:border-gray-300 rounded-[5px]">
            Approved
          </button>
        </div>
        {/* Reject Reason Modal */}
        {showRejectModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center m-0">
            <div
              className="absolute inset-0 bg-[#1211126e]"
              onClick={handleCloseModal}
            />
            <div className="relative bg-white rounded-xl shadow-xl p-4 w-full max-w-md mx-auto">
              <form onSubmit={handleSubmitReject}>
                <label className="block text-gray-600 mb-2">
                  Reason / Comment
                </label>
                <textarea
                  className="w-full border border-gray-300 rounded-lg p-3 min-h-[100px] mb-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="write your reason/comment here"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  required
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700 font-semibold"
                  >
                    Submit
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReferralEntityDetail;
