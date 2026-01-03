import React from 'react';
import RefSubscription from '../../pages/referral_partner/RefSubscription';

import DashboardHeader from '../../components/DashboardHeader';

const BookingSubscription = () => {
  return (
    <>
      <DashboardHeader title="My Subscription" />
      <div>
        <RefSubscription />
      </div>
    </>
  );
};

export default BookingSubscription;
