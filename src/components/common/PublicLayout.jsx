import { Outlet } from 'react-router-dom';
import PreLoginOffersPopup from './PreLoginOffersPopup';

export default function PublicLayout() {
  return (
    <>
      <Outlet />
      <PreLoginOffersPopup />
    </>
  );
}
