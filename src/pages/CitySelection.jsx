import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setSelectedCity } from '../store/slices/workspaceFilterSlice';

const CITIES = [
  { name: 'Jaipur', icon: '🏰', image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&q=80&w=800' },
  { name: 'Ahmedabad', icon: '🏛️', image: 'https://images.unsplash.com/photo-1600100411709-64d8a1816b3e?auto=format&fit=crop&q=80&w=800' },
  { name: 'Kota', icon: '🏭', image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&q=80&w=800' }
];

export default function CitySelection({ onClose }) {
  const dispatch = useDispatch();

  const handleSelectCity = (city) => {
    dispatch(setSelectedCity(city));
    if (onClose) onClose();
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 max-w-5xl w-full text-center space-y-10 shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
            Where would you like to work?
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Select your city to discover flexible office spaces, managed offices, and premium coworking environments tailored for you.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-3xl mx-auto">
          {CITIES.map((city) => (
            <button
              key={city.name}
              onClick={() => handleSelectCity(city.name)}
              className="group relative h-64 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 focus:outline-none focus:ring-4 focus:ring-teal-500"
            >
              <div className="absolute inset-0">
                <img
                  src={city.image}
                  alt={city.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col items-center justify-end h-full">
                <span className="text-4xl mb-2 filter drop-shadow-md">{city.icon}</span>
                <h3 className="text-2xl font-bold text-white tracking-wide">{city.name}</h3>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
