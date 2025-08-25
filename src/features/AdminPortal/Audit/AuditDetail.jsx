import React, { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import {
  FaCar, FaUserClock, FaWifi, FaHouse, FaMapPin
} from "react-icons/fa6";
import { FiArrowLeft, FiCoffee, FiZap } from "react-icons/fi";
import { LuDroplets, LuUser } from "react-icons/lu";
import { IoAccessibility } from "react-icons/io5";
import { BiCoffee } from "react-icons/bi";
import { Link } from "react-router-dom";

function AuditDetail() {
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [enlargedImage, setEnlargedImage] = useState(null);

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
  };

  const handleReject = () => setShowRejectModal(true);
  const handleCloseModal = () => {
    setShowRejectModal(false);
    setRejectReason("");
  };

  const handleSubmitReject = (e) => {
    e.preventDefault();
    setShowRejectModal(false);
    setRejectReason("");
  };

  const amenities = [
    {
      name: "Wi-Fi",
      icon: FaWifi,
      image:
        "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=600",
      description: "High-speed internet",
    },
    {
      name: "Free Coffee",
      icon: BiCoffee,
      image:
        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600",
      description: "Complimentary beverages",
    },
    {
      name: "Car Parking",
      icon: FaCar,
      image:
        "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=600",
      description: "Secure parking space",
    },{
      name: "Wheel Chair",
      icon: IoAccessibility,
      image:
        "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=200&h=120&fit=crop",
      description: "Accessible facilities",
    },
    {
      name: "24/7 Services",
      icon: FaUserClock,
      image:
        "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=200&h=120&fit=crop",
      description: "Round-the-clock access",
    },
    {
      name: "Charging Plug",
      icon: FiZap,
      image:
        "https://images.unsplash.com/photo-1518770660439-4636190af475?w=200&h=120&fit=crop",
      description: "Power outlets available",
    },
    {
      name: "Restroom",
      icon: FaHouse,
      image:
        "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=200&h=120&fit=crop",
      description: "Clean facilities",
    },
    {
      name: "mineral water",
      icon: LuDroplets,
      image:
        "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=200&h=120&fit=crop",
      description: "Fresh drinking water",
    },
  ];

  const spaceTypes = [
    {
      name: "Meeting Room",
      icon: LuUser,
      image:
        "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600",
      description: "Professional meeting spaces",
    },
    {
      name: "Cafeteria",
      icon: FiCoffee,
      image:
        "https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=600",
      description: "Dining and social area",
    },
  ];

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Audit Detail" />
      <Link
        to="/admin/entityAudits"
        className="flex items-center gap-2 text-sm text-teal-700 hover:underline px-6 mt-2 py-1"
      >
        <FiArrowLeft className="text-lg" />
        <span>Back</span>
      </Link>

      <div className="min-h-screen bg-gray-50 px-2 py-4 md:p-6 space-y-8"><div className="">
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
        {/* Amenities Section */}
        <div className="bg-white border border-gray-200 rounded-[20px] p-5">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Amenities</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {amenities.map((amenity) => {
              const IconComponent = amenity.icon;
              const isSelected = selectedAmenities.includes(amenity.name);

              return (
                <div
                  key={amenity.name}
                  onClick={() => toggleAmenity(amenity.name)}
                  className={`group cursor-pointer rounded-xl border-2 transition-all duration-200 ${
                    isSelected
                      ? "border-green-500 bg-green-50" 
                      : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-md"
                  }`}
                >
                  <div className="p-4">
                    <div
                      className="relative mb-4 overflow-hidden rounded-lg cursor-zoom-in"
                      onClick={(e) => {
                        e.stopPropagation(); 
                        setEnlargedImage(amenity.image);
                      }}
                    >
                      <img
                        src={amenity.image}
                        alt={amenity.name}
                        className="w-full h-32 object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                      <div
                        className={`absolute top-3 left-3 p-2 rounded-lg ${
                          isSelected ? "bg-green-600" : "bg-white"
                        }`}
                      >
                        <IconComponent
                          className={`w-5 h-5 ${
                            isSelected ? "text-white" : "text-gray-600"
                          }`}
                        />
                      </div>
                    </div>
                    <h3
                      className={`font-semibold mb-1 ${
                        isSelected ? "text-green-900" : "text-gray-900"
                      }`}
                    >
                      {amenity.name}
                    </h3>
                    <p
                      className={`text-sm ${
                        isSelected ? "text-green-700" : "text-gray-600"
                      }`}
                    >
                      {amenity.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Space Types Section */}
        <div className="bg-white border border-gray-200 rounded-[20px] p-5">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Space Types</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {spaceTypes.map((space) => {
              const IconComponent = space.icon;
              return (
                <div
                  key={space.name}
                  className="group cursor-pointer rounded-xl border-2 border-gray-200 bg-white hover:border-gray-300 hover:shadow-md transition-all duration-200"
                >
                  <div className="p-4">
                    <div
                      className="relative mb-4 cursor-zoom-in"
                      onClick={() => setEnlargedImage(space.image)}
                    >
                      <img
                        src={space.image}
                        alt={space.name}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <div className="absolute top-3 left-3 p-2 bg-white rounded-lg">
                        <IconComponent className="w-5 h-5 text-gray-600" />
                      </div>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {space.name}
                    </h3>
                    <p className="text-sm text-gray-600">{space.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-end items-center">
          <button
            className="px-4 py-2 font-semibold text-red-600 border-2 border-gray-200 bg-white hover:border-gray-300 rounded-md"
            onClick={handleReject}
          >
            Reject
          </button>
          <button className="px-4 py-2 font-semibold text-green-700 border-2 border-gray-200 bg-white hover:border-gray-300 rounded-md">
            Approve
          </button>
        </div>
      </div>

      {/* Reject Reason Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={handleCloseModal}/>
          <div className="relative bg-white rounded-xl shadow-xl p-4 w-[80%] max-w-md mx-auto">
            <form onSubmit={handleSubmitReject}>
              <label className="block text-gray-600 mb-2">
                Reason / Comment
              </label>
              <textarea
                className="w-full border border-gray-300 rounded-lg p-3 min-h-[100px] mb-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Write your reason/comment here"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                required
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-semibold"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enlarged Image Modal */}
    {enlargedImage && (
  <div className="fixed inset-0 z-50 flex items-center justify-center">
    {/* Blurred background */}
    <div className="absolute inset-0 backdrop-blur-sm bg-black/50"></div>

    {/* Modal content */}
    <div className="relative flex items-center justify-center p-4">
      <img
        src={enlargedImage}
        alt="Enlarged preview"
        className="max-w-[90vw] max-h-[90vh] rounded-lg shadow-lg object-contain"
        style={{
          width: "auto",
          height: "auto",
          minWidth: "300px", 
          minHeight: "200px",
        }}
      />
      {/* Close button */}
    <button
  onClick={() => setEnlargedImage(null)}
  className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-2 shadow-md transition transform hover:scale-110 hover:bg-green-600 hover:text-white"
>
  ✕
</button>
    </div>
  </div>
)}
  </div>
  )}
export default AuditDetail;
