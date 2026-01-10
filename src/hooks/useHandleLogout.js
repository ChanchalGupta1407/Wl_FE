import { useLogoutMutation } from '@services/authApi';
const useHandleLogout = () => {
  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    await logout().unwrap();
  };

  return handleLogout;
};

export default useHandleLogout;
