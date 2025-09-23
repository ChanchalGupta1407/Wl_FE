import User from '../assets/default-user.jpg';

const UserAvatar = ({ fullName }) => {
  // const firstName = fullName?.split(" ")[0]; // Extract the first name

  return (
    <div className="flex items-center gap-4 text-gray-600 font-semibold justify-end">
      <span className="text-sm sm:text-base">{fullName}</span>
      <img
        src={User}
        alt="default user image"
        className="w-10 rounded-full object-cover shadow-md"
      />
    </div>
  );
};

export default UserAvatar;
