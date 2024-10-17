import React from "react";

const Offering = () => {
  const amenities = [
    {
      name: "High-Speed WiFi",
      image: "src/assets/wifi.png",
    },
    {
      name: "Parking",
      image: "src/assets/parking-area.png",
    },
    {
      name: "Wheel Chair Acessibility",
      image: "src/assets/patient.png",
    },
    {
      name: "Chargin Plugs",
      image: "src/assets/power-plug.png",
    },
    {
      name: "Restrooms",
      image: "src/assets/restroom.png",
    },
    {
      name: "Meeting Rooms",
      image: "src/assets/meeting.png",
    },
    {
      name: "24/7 Access",
      image: "src/assets/24-7.png",
    },
    {
      name: "Mineral water",
      image: "src/assets/bar-counter.png",
    },
  ];

  return (
    <div className="bg-gray-100 py-10">
      <div className="container mx-auto text-center">
        <h2 className="text-4xl font-bold mb-8">Our Workspace Offerings</h2>

        {/* Amenity Type Section */}
        <div className="mb-12">
          {/* <h3 className="text-3xl font-bold mb-6">Amenity Type</h3> */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {amenities.map((amenity, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-lg shadow-lg text-center hover:scale-105 transition-transform"
              >
                <img
                  src={amenity.image}
                  alt={amenity.name}
                  className="mx-auto w-16 h-16 object-cover mb-4 overflow-hidden"
                />
                <h4 className="text-xl font-semibold">{amenity.name}</h4>
              </div>
            ))}
          </div>
        </div>

        <div>
          {/* <h3 className="text-3xl font-bold mb-6">Our Space</h3> */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Card 1 */}
            <div className="bg-white p-6 rounded-lg shadow-lg flex">
              <img
                src="https://images.nanawall.com/blog/2023-06/Create-Flexible-Spaces-for-Families-to-Work-and-Play-with-Folding-glass-doors-Blog-Image-1.jpg?auto=format&sharp=20&fit=max"
                alt="Coffee Cup"
                className="w-3/4 h-auto rounded-l-lg object-cover overflow-hidden"
              />
              <div className="pl-4 text-left">
                {/* <span className="text-sm text-gray-500">June 7, 2024</span> */}
                <h4 className="text-xl font-bold mb-2">Game Zone</h4>
                <p className="text-gray-700 text-sm">
                  Game Zone is a thrilling entertainment space packed with
                  exciting video games, immersive experiences, and fun
                  challenges for all ages.
                </p>
                <a
                  href="#"
                  className="text-indigo-600 hover:underline mt-4 block"
                >
                  Read more →
                </a>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-white p-6 rounded-lg shadow-lg flex">
              <img
                src="https://res.cloudinary.com/dotcom-prod/images/c_fill,f_auto,g_faces:center,q_auto,w_1920/v1/wt-cms-assets/2023/08/he6kz24el4hhthmreofr/anairylightfilledworkspacewithfourpeopleworkingatdeskspacesablackandwhitedogsitsbesideadeskinthebackgroundmorepeoplearechattingonsofas.jpg"
                alt="Coffee Beans"
                className="w-3/4 h-auto rounded-l-lg object-cover overflow-hidden"
              />
              <div className="pl-4 text-left">
                {/* <span className="text-sm text-gray-500">June 7, 2024</span> */}
                <h4 className="text-xl font-bold mb-2">Pet friendly</h4>
                <p className="text-gray-700 text-sm">
                A pet-friendly space welcomes pets, providing a comfortable environment for both animals and their owners.
                </p>
                <a
                  href="#"
                  className="text-indigo-600 hover:underline mt-4 block"
                >
                  Read more →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Offering;
