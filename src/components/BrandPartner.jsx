import React from "react";

const BrandPartner = () => {
  const partners = [
    {
      name: "PAVAN SAVANSA",
      title: "RESTAURANT OWNER",
      description:
        "It was great working with workleisure, very professional at working.",
      image:
        "https://s3-alpha-sig.figma.com/img/8391/15d2/487e5db6929a074d5741d053268c532e?Expires=1734912000&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=OwBwVApDUtmIGitM58cKP~k-xRmqUXHm6-BuyomCKSDsznnCttdVjx8guyu~5Xm1PjwkOul5fCHEVojO7jIeqVAZDBxVwF2bTZB82IGJBA7xK1shP055AlGXZMCR7fq8jp0Dg2F5wDaI4OLl0pHqVfd2JRokm2d0NMieKBJW22Zn78Xp~Mkk8x7S-j8AeUWre4zPeslS9cTfPihRXcWSHM~ND-UD8SoZub9PGw2THc~rXMxfRI8gMlLv-tGgxNtv4fN95UrPW4N4JaVXUddRZZcMoV2dBZZg~QbGJWbPt135HX587tps0ZGL8eZx4ePFwfHnlNEKDyazDcQ228FlDQ__",
    },
    {
      name: "PAVAN SAVANSA",
      title: "RESTAURANT OWNER",
      description:
        "Workleisure helped me attract more customers. Highly recommend!",
      image:
        "https://s3-alpha-sig.figma.com/img/8391/15d2/487e5db6929a074d5741d053268c532e?Expires=1734912000&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=OwBwVApDUtmIGitM58cKP~k-xRmqUXHm6-BuyomCKSDsznnCttdVjx8guyu~5Xm1PjwkOul5fCHEVojO7jIeqVAZDBxVwF2bTZB82IGJBA7xK1shP055AlGXZMCR7fq8jp0Dg2F5wDaI4OLl0pHqVfd2JRokm2d0NMieKBJW22Zn78Xp~Mkk8x7S-j8AeUWre4zPeslS9cTfPihRXcWSHM~ND-UD8SoZub9PGw2THc~rXMxfRI8gMlLv-tGgxNtv4fN95UrPW4N4JaVXUddRZZcMoV2dBZZg~QbGJWbPt135HX587tps0ZGL8eZx4ePFwfHnlNEKDyazDcQ228FlDQ__",
    },
    {
      name: "PAVAN SAVANSA",
      title: "RESTAURANT OWNER",
      description: "Great experience! Professional and seamless collaboration.",
      image:
        "https://s3-alpha-sig.figma.com/img/8391/15d2/487e5db6929a074d5741d053268c532e?Expires=1734912000&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=OwBwVApDUtmIGitM58cKP~k-xRmqUXHm6-BuyomCKSDsznnCttdVjx8guyu~5Xm1PjwkOul5fCHEVojO7jIeqVAZDBxVwF2bTZB82IGJBA7xK1shP055AlGXZMCR7fq8jp0Dg2F5wDaI4OLl0pHqVfd2JRokm2d0NMieKBJW22Zn78Xp~Mkk8x7S-j8AeUWre4zPeslS9cTfPihRXcWSHM~ND-UD8SoZub9PGw2THc~rXMxfRI8gMlLv-tGgxNtv4fN95UrPW4N4JaVXUddRZZcMoV2dBZZg~QbGJWbPt135HX587tps0ZGL8eZx4ePFwfHnlNEKDyazDcQ228FlDQ__",
    },
  ];

  return (
    <div className="py-5">
      <div className="container mx-auto text-center mb-8">
        <div className="flex items-center justify-center mb-10">
          <div className="border-t-2 border-teal-700 flex-grow mx-4"></div>
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-semibold text-teal-700">
            OUR BRANDING PARTNER
          </h2>
          <div className="border-t-2 border-teal-700 flex-grow mx-4"></div>
        </div>

        <div className="flex flex-wrap justify-evenly gap-6">
          {partners.map((partner) => (
            <div className="w-[300px] h-[400px] shadow-lg rounded-2xl border border-teal-200 hover:shadow-teal-600 transition-all duration-300 p-6 text-center">
              <div className="w-24 h-24 mx-auto mb-7">
                <img
                  src={partner.image}
                  alt={partner.name}
                  className="w-full h-full object-cover rounded-full"
                />
              </div>

              <div>
                <h3 className="text-xl font-serif font-medium mb-6 text-center">
                  {partner.name}
                </h3>
              </div>

              <div>
                <p className="text-lg font-serif mb-8 text-center">
                  {partner.title}
                </p>
              </div>

              <div>
                <p className="text-base text-center  ">{partner.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BrandPartner;
