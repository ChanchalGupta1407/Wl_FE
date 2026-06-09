import { useLogoutMutation } from '@services/authApi';
import { getFCMToken } from '../utils/fcmBridge';

const useHandleLogout = () => {
  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      const fcmToken = await getFCMToken();
      await logout({ fcmToken }).unwrap();
    } catch (err) {
      console.error('Logout failed:', err);
      // Fallback if API fails, though unwrap() might already be handled
      throw err;
    }
  };

  return handleLogout;
};

export default useHandleLogout;
