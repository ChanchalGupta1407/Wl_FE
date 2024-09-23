import NotificationItem from "./NotificationItem";

const Notifications = () => {
  const notifications = [
    {
      name: 'Joey Tribbiani',
      table: 21,
      persons: 6,
      time: '11:00 am - 03:00 pm',
      date: 26,
      month: 'Feb',
      imgSrc: './../../public/profile-user.png',
    },
    {
      name: 'Rachel Green',
      table: 15,
      persons: 4,
      time: '12:00 pm - 02:00 pm',
      date: 14,
      month: 'Mar',
      imgSrc: './../../public/profile-user.png',
    },
    {
      name: 'Monica Geller',
      table: 8,
      persons: 2,
      time: '01:00 pm - 03:00 pm',
      date: 5,
      month: 'Apr',
      imgSrc: './../../public/profile-user.png',
    },
    {
      name: 'Chandler Bing',
      table: 12,
      persons: 3,
      time: '02:00 pm - 04:00 pm',
      date: 19,
      month: 'May',
      imgSrc: './../../public/profile-user.png',
    },
    {
      name: 'Phoebe Buffay',
      table: 9,
      persons: 5,
      time: '10:00 am - 12:00 pm',
      date: 22,
      month: 'Jun',
      imgSrc: './../../public/profile-user.png',
    },
    {
      name: 'Ross Geller',
      table: 3,
      persons: 2,
      time: '03:00 pm - 05:00 pm',
      date: 7,
      month: 'Jul',
      imgSrc: './../../public/profile-user.png',
    },
    {
      name: 'Janice Hosenstein',
      table: 18,
      persons: 4,
      time: '11:30 am - 01:30 pm',
      date: 11,
      month: 'Aug',
      imgSrc:'./../../public/profile-user.png',
    },
    {
      name: 'Gunther',
      table: 6,
      persons: 1,
      time: '09:00 am - 11:00 am',
      date: 30,
      month: 'Sep',
      imgSrc: './../../public/profile-user.png',
    },
    {
      name: 'Mike Hannigan',
      table: 10,
      persons: 3,
      time: '12:30 pm - 02:30 pm',
      date: 15,
      month: 'Oct',
      imgSrc: './../../public/profile-user.png',
    },
    {
      name: 'Emily Waltham',
      table: 5,
      persons: 2,
      time: '01:30 pm - 03:30 pm',
      date: 20,
      month: 'Nov',
      imgSrc: './../../public/profile-user.png',
    },
    {
      name: 'Richard Burke',
      table: 7,
      persons: 2,
      time: '02:30 pm - 04:30 pm',
      date: 25,
      month: 'Dec',
      imgSrc: './../../public/profile-user.png',
    },
];


  return (
    <div className="absolute right-0 sm:right-3 mt-20 sm:w-[45vh] w-[30vh] bg-white shadow-lg border border-gray-300 rounded-lg p-4 max-h-[75vh] overflow-y-auto z-40">
      <ul>
        {notifications.map((notification, index) => (
          <NotificationItem key={index} {...notification} />
        ))}
      </ul>
    </div>
  );
};

export default Notifications;