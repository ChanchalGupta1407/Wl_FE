import { notifications } from "../../public/dummydata";
import NotificationItem from "./NotificationItem";

const Notifications = () => {
  return (
    <div className="absolute right-0 sm:right-3 mt-20 sm:w-[45vh] w-[40vh] bg-white shadow-lg border border-gray-300 rounded-lg p-4 max-h-[75vh] overflow-y-auto z-40">
      <ul>
        {notifications.map((notification, index) => (
          <NotificationItem key={index} {...notification} />
        ))}
      </ul>
    </div>
  );
};

export default Notifications;