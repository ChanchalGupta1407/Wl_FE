import React from 'react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import Subscription from '../components/Subscription';

function SubscriptionLanding() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <section className="py-16 px-4 md:py-24">
        <div className="container mx-auto max-w-6xl">
          <Subscription userType="professional" />
        </div>
      </section>
      <Footer />
    </div>
  );
}

export default SubscriptionLanding;
