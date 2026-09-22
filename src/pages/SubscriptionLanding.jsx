import React from 'react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import Subscription from '../components/Subscription';
import SEO from '../components/common/SEO';

function SubscriptionLanding({ userType }) {
  const seoData = {
    professional: {
      title: 'WorkLeisure | Plans for Remote Professionals',
      description:
        'Flexible café co-working subscriptions for freelancers & remote professionals in Jaipur. High-speed Wi-Fi, guaranteed seating & vibrant workspaces.',
      keywords:
        'remote work plans, coworking for professionals, work from cafe Jaipur, freelancers subscription Jaipur',
      canonical: 'https://workleisure.in/working-professional/subscription-plans',
    },
    entity: {
      title: 'WorkLeisure | Café Workspace Plans for Restaurants & Cafés',
      description:
        'Turn your café into a co-working space with WorkLeisure. Monetize idle seating with remote working customers.',
      keywords: 'cafe coworking partnership, convert cafe into workspace, coworking cafe program',
      canonical: 'https://workleisure.in/entity/subscription-plans',
    },
    corporate: {
      title: 'WorkLeisure | Corporate Remote Work Subscriptions',
      description:
        'Smart workspace plans for companies. Give employees café access, hybrid workspaces & productivity hubs across Jaipur.',
      keywords: 'corporate coworking plans, hybrid work subscriptions, employee cafe working plans',
      canonical: 'https://workleisure.in/organisation/subscription-plans',
    },
    default: {
      title: 'WorkLeisure | Subscription Plans',
      description:
        'Flexible subscription plans for working professionals, cafés, and organisations to build hybrid workspaces.',
      keywords: 'coworking subscription plans, hybrid workspace plans',
      canonical: 'https://workleisure.in/subscription-plans',
    },
  };

  const { title, description, keywords, canonical } = seoData[userType] || seoData.default;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <SEO title={title} description={description} keywords={keywords} canonical={canonical} />

      <Navbar />

      <section className="pt-32 pb-16 px-4 md:pt-36 md:pb-24">
        <div className="container mx-auto max-w-6xl">
          <Subscription userType={userType} isLandingPage={true} />
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default SubscriptionLanding;
