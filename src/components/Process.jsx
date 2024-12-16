import React from "react";

const Process = () => {
  const cards = [
    {
      title: "Working Professional",
      description:
        "Experienced professional with a proven track record of delivering results in industry",
      icon: "https://s3-alpha-sig.figma.com/img/444c/f679/8d1afeae26816addbd2db9f7e1fd3001?Expires=1734912000&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=mLXdswp4oN6sH9ztV1ZcoA7vJUFW0Xabc8MQKlqsF7KbcQ9Fhq2TE3lAFi1CzkA4irbYIQddm6z6ZppTHP14~ju2xMlatXiLT4oIMn~Jn95mMb9ggRHPMT8FPrDUSPG3xKN6~wZJw-GSASeaSZ15ox8Od7j0N~BRggyTaZqVsqpOX71UWNZ4Mh8i~2EpIVm64gxBIzL67uMhiMAx5vk8id7UTzQk2UQbqV~7J9NotG0jAzK1J8ybeg67EKRxj7dYkJ-lgBXsdnLuFDgLiRnJF~~v~4I1FYzZ5izqryE-HXBuFpHRitt1hRf6mY0sE4Lnl7yUro-7SLXarHm4LNGUTw__",
    },
    {
      title: "Entity Owner",
      description:
        "Founder and owner of entity driving growth and innovation in industry",
      icon: "https://s3-alpha-sig.figma.com/img/79b1/e9f2/810d1e754ce9a8e3fb9bb26ad444bf35?Expires=1734912000&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=Kqu32y5QDBIVHdPZzmIL5jCUyWOaa8Va-GfX4SzHAoSOE0eRz42sCQx6lyBF9edG7jD509uTkLU5ZLxf8kQ8-BDBuxdaUb-EU0clGnfF8bEOjaXg~Ki6QRq-QpEi2CP5NEJNnZ6emCMEL1E19Fbr34rMzyQiB3FzItUKMjEimckbROIhups0ylF17qrsaVvfXiBsByPuQNKRF8TUYaIj~0lpSWqg3axDr0oHIITOK~9~JOqg4h2~LHLQheN2Wgkwjga6I~lyKkEWUE~RtjdOZwvZGkLZmm59sISRPP-roEt0t1nzM1aJQW3r1dCyrgBSevdx7QN~RURZRpYdGUCI9w__",
    },
    {
      title: "Referral Partner",
      description: "Connecting clients with trusted services for mutual growth",
      icon: "https://s3-alpha-sig.figma.com/img/77e2/dfa3/0c72c9f7a87f86e747358a0cfd36b50c?Expires=1734912000&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=QncRhuJenQLxQZeOWO9Oxxmo0MXoiAL6dLqN-Y840LPVkU-ZONMT~7s6EnLmVDMNOpZ8xLBh1gbbMmTTqZw15tYylTvj1Ng733j3v8ttjymxIDXeKvei-vpI2zYX010Ep3GD-SIvbR3Zz6O9TPNxuheL0x~Sczd9f5qCVi-5pLlcbFvYmv029nI~W~IQ1kWBG4k-ocLIy6zXetd-mYx9qspvbaAZ7ViA1o49m5VAuBI5eKlOqcxSV2pUnwkXkFER0SGGxWOT7PZHEwj8yrsYYftxYUIseWpsUFVjfV2XGCtORnILTdqmhwCpQqJslXDUzKgPIN6UXTpb5Y3OceYy8Q__",
    },
  ];

  return (
    <div className=" py-5">
      <div className="container mx-auto text-center mb-8">
        <div className="flex items-center justify-center mb-10">
          <div className="border-t-2 border-teal-700 flex-grow mx-4"></div>
          <h2 className="text-2xl sm:text-3xl md:text-3xl font-semibold text-color">
            OUR PROCESS
          </h2>
          <div className="border-t-2 border-teal-700 flex-grow mx-4"></div>
        </div>

        <div className="flex flex-wrap justify-evenly gap-8">
          {cards.map((card, index) => (
            <div
              key={index}
              className="w-72 h-72 p-6 bg-white shadow-lg rounded-2xl border border-teal-200 hover:shadow-teal-600 transition-all duration-300 flex flex-col justify-between"
            >
              <div className="flex items-center justify-center">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mb-6">
                  <img src={card.icon} alt={card.title} className="w-20 h-16" />
                </div>
              </div>

              <h3 className="text-xl font-serif mb-6">{card.title}</h3>

              <p className="text-sm font-serif mb-6 leading-6 text-center p-2">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Process;
