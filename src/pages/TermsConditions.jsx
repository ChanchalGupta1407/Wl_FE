import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import { useGetCreditConfigQuery } from '../store/services/creditConfigApi';

const TermsConditions = ({ hideHeader = false }) => {
  const navigate = useNavigate();
  const { data: creditConfig } = useGetCreditConfigQuery();
  return (
    <div className="font-sans">
      {/* Header Section */}
      {!hideHeader && (
        <header className="relative w-full h-fit bg-cover bg-center py-4">
          {/* Content inside Header */}
          <div className="relative flex items-center justify-between h-full px-8 rounded-lg">
            {/* Back Button */}
            <Button
              className="bg-[#0d9488] text-white px-4 py-1 rounded-lg text-sm xl:text-lg"
              onClick={() => navigate('/')}
              title="Back"
            >
              ← Back
            </Button>

            {/* Title */}
            <h1 className="text-white text-2xl lg:text-6xl font-bold">Terms &amp; Conditions</h1>
          </div>
        </header>
      )}

      <div className="p-8 bg-white">
        <section className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-semibold text-teal-500">Introduction</h1>
            <p className="text-black font-bold">Last Updated: 4 June, 2026</p>
          </div>
          <p className="text-gray-700 mt-4">
            Welcome to WorkLeisure! These Terms and Conditions govern your use of our mobile
            application and website (collectively, the "Service") provided by WorkLeisure ("we,"
            "us," or "our").
          </p>
          <p className="text-gray-700 mt-2">
            By accessing or using the Service, you agree to be bound by these Terms. If you do not
            agree, please do not use the Service.
          </p>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">1. Definitions</h2>
          <ul className="list-disc list-inside text-gray-700">
            <li>
              <strong>Service:</strong> Refers to the mobile application, website, and associated
              services provided by WorkLeisure.
            </li>
            <li>
              <strong>User:</strong> Refers to any person who registers, accesses, or uses the
              Service.
            </li>
            <li>
              <strong>Vendor:</strong> Refers to businesses or venues that list their workspaces on
              our Service.
            </li>
            <li>
              <strong>Booking:</strong> A confirmed reservation of a workspace for a specified
              duration made through the Service.
            </li>
            <li>
              <strong>Subscription:</strong> A recurring or one-time plan that grants the user a
              quota of free workspace hours per period.
            </li>
            <li>
              <strong>Wallet Credits:</strong> Non-cashable credits stored in your WorkLeisure
              account that can be used towards future bookings.
            </li>
          </ul>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">2. Registration and Account</h2>
          <ul className="list-disc list-inside text-gray-700">
            <li>You must be at least 18 years old to create an account.</li>
            <li>You agree to provide accurate and complete information during registration.</li>
            <li>
              You are responsible for maintaining the confidentiality of your account credentials.
            </li>
            <li>
              We reserve the right to suspend or terminate your account for any breach of these
              Terms.
            </li>
          </ul>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">3. Services Offered</h2>
          <p className="text-gray-700">
            WorkLeisure connects users with curated workspaces in cafes, entities, and other venues
            offering high-speed internet and other amenities. Our platform allows:
          </p>
          <ul className="list-disc list-inside text-gray-700 mt-2">
            <li>Users to search for and book workspaces.</li>
            <li>Vendors to list their venues and services.</li>
          </ul>
        </section>

        <hr className="border-gray-300 my-6" />

        {/* === SECTION 4: PRICING === */}
        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">
            4. Workspace Booking Pricing
          </h2>
          <p className="text-gray-700 mb-3">
            Day bookings are rounded up to the nearest hour. The applicable rates are as follows:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-700 border border-gray-200 rounded-lg">
              <thead className="bg-teal-50 text-teal-700">
                <tr>
                  <th className="px-4 py-2 border-b">Duration / Type</th>
                  <th className="px-4 py-2 border-b">Rate</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="px-4 py-2">Under 3 hours</td>
                  <td className="px-4 py-2">₹149 per hour</td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-2">3–5 hours</td>
                  <td className="px-4 py-2">₹49 per hour</td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-2">Exactly 6 hours</td>
                  <td className="px-4 py-2">₹250 flat</td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-2">Beyond 6 hours</td>
                  <td className="px-4 py-2">₹250 flat + ₹49 per additional hour over 6</td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-2">Weekly booking</td>
                  <td className="px-4 py-2">₹1,250 flat per guest</td>
                </tr>
                <tr>
                  <td className="px-4 py-2">Monthly booking</td>
                  <td className="px-4 py-2">₹4,500 flat per guest</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-gray-700 mt-2 text-sm">
            All fees are displayed clearly before confirmation of booking.
          </p>
        </section>

        <hr className="border-gray-300 my-6" />

        {/* === SECTION 5: PAYMENTS === */}
        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">5. Payments</h2>
          <ul className="list-disc list-inside text-gray-700">
            <li>
              All payments made through our platform are processed securely via{' '}
              <strong>Razorpay</strong>.
            </li>
            <li>
              We accept UPI, net banking, debit cards, credit cards, and wallet payments as
              supported by Razorpay.
            </li>
            <li>
              WorkLeisure does not store your full card numbers or banking credentials on our
              servers. All sensitive payment data is handled by Razorpay under PCI-DSS compliance.
            </li>
          </ul>
        </section>

        <hr className="border-gray-300 my-6" />

        {/* === SECTION 6: CANCELLATION & REFUNDS === */}
        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">
            6. Cancellation &amp; Refund Policy
          </h2>
          <p className="text-gray-700 mb-3">
            Users may cancel workspace bookings subject to the following conditions:
          </p>

          <h3 className="font-medium mt-4 mb-2">6.1 Cancellation Window</h3>
          <ul className="list-disc list-inside text-gray-700">
            <li>
              <strong>No refund</strong> is provided if the booking is cancelled less than{' '}
              <strong>2 hours</strong> before the scheduled start time.
            </li>
            <li>
              If cancelled at least <strong>2 hours</strong> before the start time, you may choose
              between a <strong>cash refund</strong> or <strong>wallet credit refund</strong>.
            </li>
          </ul>

          <h3 className="font-medium mt-4 mb-2">6.2 Cash Refund (Time-Tiered)</h3>
          <p className="text-gray-700 mb-2">
            Cash refunds are calculated as a percentage of the booking amount paid, based on how far
            in advance you cancel:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-700 border border-gray-200 rounded-lg">
              <thead className="bg-teal-50 text-teal-700">
                <tr>
                  <th className="px-4 py-2 border-b">Cancellation Window</th>
                  <th className="px-4 py-2 border-b">Refund Percentage</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="px-4 py-2">24+ hours before start</td>
                  <td className="px-4 py-2">100%</td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-2">12–24 hours before start</td>
                  <td className="px-4 py-2">75%</td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-2">6–12 hours before start</td>
                  <td className="px-4 py-2">50%</td>
                </tr>
                <tr>
                  <td className="px-4 py-2">2–6 hours before start</td>
                  <td className="px-4 py-2">25%</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="font-medium mt-4 mb-2">6.3 Wallet Credit Refund (Flat Slab)</h3>
          <p className="text-gray-700 mb-2">
            Alternatively, you may choose wallet credits instead of a cash refund. Wallet credit
            refunds are available regardless of cancellation timing (as long as the cancellation is
            made at least 2 hours before the booking start time). The credit amount is determined by
            the amount originally paid:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-700 border border-gray-200 rounded-lg">
              <thead className="bg-teal-50 text-teal-700">
                <tr>
                  <th className="px-4 py-2 border-b">Amount Paid</th>
                  <th className="px-4 py-2 border-b">Wallet Credit Issued</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="px-4 py-2">Under ₹100</td>
                  <td className="px-4 py-2">₹50</td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-2">₹100 – ₹249</td>
                  <td className="px-4 py-2">₹100</td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-2">₹250 – ₹499</td>
                  <td className="px-4 py-2">₹150</td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-2">₹500 – ₹999</td>
                  <td className="px-4 py-2">₹300</td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-2">₹1,000 – ₹2,499</td>
                  <td className="px-4 py-2">₹600</td>
                </tr>
                <tr>
                  <td className="px-4 py-2">₹2,500+</td>
                  <td className="px-4 py-2">₹1,000</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-gray-700 mt-2 text-sm italic">
            Wallet credits do not expire and can be applied to any future booking on WorkLeisure.
          </p>
        </section>

        <hr className="border-gray-300 my-6" />

        {/* === SECTION 7: SUBSCRIPTIONS === */}
        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">7. Subscription Plans</h2>
          <p className="text-gray-700 mb-3">
            WorkLeisure offers subscription plans that provide a quota of free workspace hours per
            billing period:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-700 border border-gray-200 rounded-lg">
              <thead className="bg-teal-50 text-teal-700">
                <tr>
                  <th className="px-4 py-2 border-b">Plan</th>
                  <th className="px-4 py-2 border-b">Free Hours per Period</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="px-4 py-2">Day Pass</td>
                  <td className="px-4 py-2">6 hours</td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-2">Weekly</td>
                  <td className="px-4 py-2">30 hours</td>
                </tr>
                <tr>
                  <td className="px-4 py-2">Monthly</td>
                  <td className="px-4 py-2">120 hours</td>
                </tr>
              </tbody>
            </table>
          </div>
          <ul className="list-disc list-inside text-gray-700 mt-3">
            <li>
              Subscriptions cover up to <strong>2 guests</strong> per booking. From the 3rd guest
              onwards, standard workspace rates apply.
            </li>
            <li>
              Hours used beyond the subscription quota are charged at standard workspace rates.
            </li>
            <li>
              Subscription plans are <strong>non-refundable</strong> once activated.
            </li>
            <li>
              Unused hours within a subscription period do not carry over to the next period.
            </li>
            <li>
              Subscribers may cancel future renewals at any time; the cancellation takes effect at
              the end of the current billing period.
            </li>
          </ul>
        </section>

        <hr className="border-gray-300 my-6" />

        {/* === SECTION 8: CREDIT REWARDS === */}
        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">8. Credit Rewards Programme</h2>
          <p className="text-gray-700 mb-2">
            Users earn reward credits only when paying with real money (not wallet credits or
            promo-free bookings), after the booking or order is successfully completed:
          </p>
          <ul className="list-disc list-inside text-gray-700">
            <li>
              Earn up to <strong>{creditConfig?.spendCashbackPercent ?? '—'}%</strong> of eligible cash spend as credit
              points (random {creditConfig?.spendCashbackPercentMin ?? 1}–{creditConfig?.spendCashbackPercentMax ?? creditConfig?.spendCashbackPercent ?? 20}% applied per transaction).
            </li>
            <li>
              Credits are awarded after successful payment and completion — not on cancelled,
              failed, or refunded transactions.
            </li>
            <li>
              <strong>{creditConfig?.creditRateLabel || 'Loading…'}</strong>
              {creditConfig?.creditValuePaise != null
                ? ` (${creditConfig.creditValuePaise} paise)`
                : ''}{' '}
              when redeemed on
              future bookings.
            </li>
            <li>
              No points are awarded if the booking is fully covered by a subscription quota, a 100%
              promo code, or the first-booking-free offer.
            </li>
          </ul>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">
            9. User Responsibilities
          </h2>
          <ul className="list-disc list-inside text-gray-700">
            <li>You agree to use the Service responsibly and legally.</li>
            <li>You shall not misuse or abuse the workspaces or the platform.</li>
            <li>You are responsible for any damage caused during your use of listed venues.</li>
          </ul>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">
            10. Vendor Responsibilities
          </h2>
          <ul className="list-disc list-inside text-gray-700">
            <li>Vendors are responsible for the accuracy of their listings.</li>
            <li>
              Vendors must ensure that their amenities meet the descriptions provided on the
              Service.
            </li>
          </ul>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">
            11. Termination of Service
          </h2>
          <p className="text-gray-700">
            We reserve the right to suspend or terminate access to the Service for any user or
            vendor at our sole discretion if they violate these Terms.
          </p>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">12. Privacy Policy</h2>
          <p className="text-gray-700">
            Your use of the Service is subject to our Privacy Policy, which outlines how we collect,
            use, and protect your personal data.
          </p>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">
            13. Limitation of Liability
          </h2>
          <p className="text-gray-700">
            To the fullest extent permitted by law, WorkLeisure shall not be liable for any
            indirect, incidental, or consequential damages arising from your use of the Service.
          </p>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">14. Governing Law</h2>
          <p className="text-gray-700">
            These Terms are governed by the laws of India. Any disputes arising from these Terms
            shall be subject to the exclusive jurisdiction of the courts of Jaipur, Rajasthan.
          </p>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">15. Contact Us</h2>
          <p className="text-gray-700">
            If you have any questions or concerns, please contact us at:
          </p>
          <ul className="list-disc list-inside text-gray-700 mt-2">
            <li>Email: info@workleisure.in</li>
            <li>Phone: +91 7877531410</li>
          </ul>
        </section>
      </div>
    </div>
  );
};

export default TermsConditions;
