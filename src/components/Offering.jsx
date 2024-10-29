import React from "react";

const Offering = () => {
  const amenities = [
    {
      name: "High-Speed WiFi",
      image: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/wifi.png",
    },
    {
      name: "Parking",
      image: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/parking-area.png",
    },
    {
      name: "Wheel Chair Acessibility",
      image: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/patient.png",
    },
    {
      name: "Charging Plugs",
      image: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/power-plug.png",
    },
    {
      name: "Restrooms",
      image: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/restroom.png",
    },
    {
      name: "Meeting Rooms",
      image: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/meeting.png",
    },
    {
      name: "24/7 Access",
      image: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/24-7.png",
    },
    {
      name: "Mineral water",
      image: "https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/water.png",
    },
  ];

  return (
    <div className="bg-gray-100 py-10">
      <div className="container mx-auto text-center">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-8">Our Workspace Offerings</h2>

        {/* Amenity Type Section */}
        <div className="mb-12">
          {/* <h3 className="text-3xl font-bold mb-6">Amenity Type</h3> */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 md:gap-8 gap-4 sm:gap-4">
            {amenities.map((amenity, index) => (
              <div
                key={index}
                className="bg-white md:p-6 p-5 rounded-lg shadow-lg text-center hover:scale-105 transition-transform mx-4"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Card 1 */}
            <div className="bg-white p-6 rounded-lg shadow-lg flex">
              <img
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS8pr0hifjGwVti5Pfhs4zCQu82JwaEbXUl2w&s"
                alt="Game Zone"
                className="w-48 h-48 rounded-l-lg object-cover"
              />
              <div className="pl-4 text-left">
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
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRidk3jD7Yhxz_3ngGAyF06KPvSpC_43fI9SxDU_hylsHQojSjRdJPZr9M01mrDiMCP8og&usqp=CAU"
                alt="Pet Friendly"
                className="w-48 h-48 rounded-l-lg object-cover"
              />
              <div className="pl-4 text-left">
                <h4 className="text-xl font-bold mb-2">Pet Friendly</h4>
                <p className="text-gray-700 text-sm">
                  A pet-friendly space welcomes pets, providing a comfortable
                  environment for both animals and their owners.
                </p>
                <a
                  href="#"
                  className="text-indigo-600 hover:underline mt-4 block"
                >
                  Read more →
                </a>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-white p-6 rounded-lg shadow-lg flex">
              <img
                src="https://th.bing.com/th/id/OIP.HPjWEEjtuPlxyNE9SCN4CQHaEJ?rs=1&pid=ImgDetMain"
                alt="Nature Friendly"
                className="w-48 h-48 rounded-l-lg object-cover"
              />
              <div className="pl-4 text-left">
                <h4 className="text-xl font-bold mb-2">Nature Friendly</h4>
                <p className="text-gray-700 text-sm">
                  Experience the perfect blend of work and leisure in harmony
                  with nature, where productivity meets tranquility.
                </p>
                <a
                  href="#"
                  className="text-indigo-600 hover:underline mt-4 block"
                >
                  Read more →
                </a>
              </div>
            </div>

            {/* Card 4 */}
            <div className="bg-white p-6 rounded-lg shadow-lg flex">
              <img
                src="https://dynamic-media-cdn.tripadvisor.com/media/photo-o/1d/27/21/dd/last-bite-bar.jpg?w=600&h=400&s=1"
                alt="Cafe"
                className="w-48 h-48 rounded-l-lg object-cover"
              />
              <div className="pl-4 text-left">
                <h4 className="text-xl font-bold mb-2">Cafe</h4>
                <p className="text-gray-700 text-sm">
                  Relax, work, and connect in our cozy café, where productivity
                  meets comfort and great coffee.
                </p>
                <a
                  href="#"
                  className="text-indigo-600 hover:underline mt-4 block"
                >
                  Read more →
                </a>
              </div>
            </div>
            {/* Card 5 */}
            <div className="bg-white p-6 rounded-lg shadow-lg flex">
              <img
                src="https://th.bing.com/th/id/R.a1eb67370b1c79e410a37ebf433dbb31?rik=VAMxtmOWykF5ZQ&pid=ImgRaw&r=0"
                alt="Coffee Cup"
                className="w-48 h-48 rounded-l-lg object-cover"
              />
              <div className="pl-4 text-left">
                <h4 className="text-xl font-bold mb-2">Restaurant</h4>
                <p className="text-gray-700 text-sm">
                  Savor delicious meals while you work and unwind in our serene
                  restaurant, where productivity meets relaxation.
                </p>
                <a
                  href="#"
                  className="text-indigo-600 hover:underline mt-4 block"
                >
                  Read more →
                </a>
              </div>
            </div>

            {/* Card 6 */}
            <div className="bg-white p-6 rounded-lg shadow-lg flex">
              <img
                src="https://th.bing.com/th/id/OIP.FtudhIBH-HYhxMpS4TU-sAHaE8?rs=1&pid=ImgDetMain"
                alt="Coffee Cup"
                className="w-48 h-48 rounded-l-lg object-cover"
              />
              <div className="pl-4 text-left">
                {/* <span className="text-sm text-gray-500">June 7, 2024</span> */}
                <h4 className="text-xl font-bold mb-2">Hotel</h4>
                <p className="text-gray-700 text-sm">
                  Discover the perfect balance of work and relaxation at our
                  hotel, where modern amenities meet serene comfort.
                </p>
                <a
                  href="#"
                  className="text-indigo-600 hover:underline mt-4 block"
                >
                  Read more →
                </a>
              </div>
            </div>

            {/* Card 7 */}
            <div className="bg-white p-6 rounded-lg shadow-lg flex">
              <img
                src="https://s.hdnux.com/photos/01/15/10/22/20219009/10/rawImage.jpg"
                alt="Coffee Cup"
                className="w-48 h-48 rounded-l-lg object-cover"
              />
              <div className="pl-4 text-left">
                {/* <span className="text-sm text-gray-500">June 7, 2024</span> */}
                <h4 className="text-xl font-bold mb-2">Live Music</h4>
                <p className="text-gray-700 text-sm">
                  Enjoy live music that perfectly complements your work and
                  leisure, creating an inspiring and relaxing atmosphere.
                </p>
                <a
                  href="#"
                  className="text-indigo-600 hover:underline mt-4 block"
                >
                  Read more →
                </a>
              </div>
            </div>

            {/* Card 8 */}
            <div className="bg-white p-6 rounded-lg shadow-lg flex">
              <img
                src="https://t4.ftcdn.net/jpg/06/73/51/37/360_F_673513780_23Jgm9VFJLIIwcrtTYkODLzjOv919jGQ.jpg"
                alt="Coffee Cup"
                className="w-48 h-48 rounded-l-lg object-cover"
              />
              <div className="pl-4 text-left">
                {/* <span className="text-sm text-gray-500">June 7, 2024</span> */}
                <h4 className="text-xl font-bold mb-2">Live Sports</h4>
                <p className="text-gray-700 text-sm">
                  Catch live sports action while you work and relax, blending
                  excitement with productivity in a vibrant atmosphere.
                </p>
                <a
                  href="#"
                  className="text-indigo-600 hover:underline mt-4 block"
                >
                  Read more →
                </a>
              </div>
            </div>
            {/* Card 9 */}
            <div className="bg-white p-6 rounded-lg shadow-lg flex">
              <img
                src="https://th.bing.com/th/id/R.6e956e3551f5fd756e325374bc257cd6?rik=Tcm4Lr%2fvnrncHQ&pid=ImgRaw&r=0"
                alt="Coffee Cup"
                className="w-48 h-48 rounded-l-lg object-cover"
              />
              <div className="pl-4 text-left">
                {/* <span className="text-sm text-gray-500">June 7, 2024</span> */}
                <h4 className="text-xl font-bold mb-2">Bar</h4>
                <p className="text-gray-700 text-sm">
                  Unwind and socialize in our vibrant bar, where work meets
                  leisure with refreshing drinks and a lively atmosphere.
                </p>
                <a
                  href="#"
                  className="text-indigo-600 hover:underline mt-4 block"
                >
                  Read more →
                </a>
              </div>
            </div>
            {/* Card 10 */}
            <div className="bg-white p-6 rounded-lg shadow-lg flex">
              <img
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxmbrfnozchmh34nIi6NZUtL-IutOV0CL34Q&s://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQatcnKD4akHt58ptjTyIo5R0IFAxMzdQd3DA&s"
                alt="Nature Friendly"
                className="w-48 h-48 rounded-l-lg object-cover"
              />
              <div className="pl-4 text-left">
                <h4 className="text-xl font-bold mb-2">Smoking Zone</h4>
                <p className="text-gray-700 text-sm">
                  Enjoy designated smoking areas that balance relaxation with
                  productivity, ensuring a comfortable environment for all.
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
