import OrganisationHeader from '../../../components/OrganisationHeader';
import Subscription from '../../../components/Subscription';

const OrganisationSubscription = () => {
  return (
    <div>
      <OrganisationHeader title="Subscription" />

      <Subscription userType="corporate" />
    </div>
  );
};

export default OrganisationSubscription;
