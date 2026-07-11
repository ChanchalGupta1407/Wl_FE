import { useNavigate } from 'react-router-dom';

const PrivacyPolicy = ({ onClose }) => {
  const navigate = useNavigate();
  return (
    <div className="font-sans">
      {/* Header Section */}
      <header className="relative w-full h-fit bg-cover bg-center py-4">
        {/* Content inside Header */}
        <div className="relative flex items-center justify-between h-full px-8 rounded-lg">
          {/* Back Button */}
          <button
            className="bg-[#0d9488] text-white px-4 py-1 rounded-lg text-sm xl:text-lg"
            onClick={() => {
              if (onClose) onClose();
              else navigate(-1);
            }}
          >
            ← Back
          </button>

          {/* Title */}
          <h1 className="text-white text-2xl font-bold">Privacy Policy</h1>
        </div>
      </header>

      <div className="p-8 bg-white">
        <section className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-semibold text-teal-500">Introduction</h2>
            <p className="text-black font-bold text-sm">Last Updated: 4 June, 2026</p>
          </div>
          <p className="text-gray-700">
            Welcome to WorkLeisure. Your privacy is critically important to us, and we are committed
            to protecting it. This Privacy Policy explains how we collect, use, and safeguard your
            information when you use our web application ("WorkLeisure," "we," "our," or "us").
          </p>
          <p className="text-gray-700 mt-2">
            By accessing or using WorkLeisure, you agree to the terms of this Privacy Policy. If you
            do not agree, please refrain from using the application.
          </p>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">1. Information We Collect</h2>
          <p className="text-gray-700">
            We may collect and process the following types of information:
          </p>

          <h3 className="font-medium mt-4">1.1 Personal Information:</h3>
          <ul className="list-disc list-inside text-gray-700">
            <li>Name</li>
            <li>Email address</li>
            <li>Phone number</li>
            <li>Job title and company (if applicable)</li>
          </ul>

          <h3 className="font-medium mt-4">1.2 Account and Authentication Information:</h3>
          <ul className="list-disc list-inside text-gray-700">
            <li>Username and password (encrypted)</li>
          </ul>

          <h3 className="font-medium mt-4">1.3 Payment and Transaction Information:</h3>
          <ul className="list-disc list-inside text-gray-700">
            <li>
              Payment details are processed securely by our payment gateway partner, Razorpay. We do
              not store your full card number or bank credentials on our servers.
            </li>
            <li>
              Transaction history including booking amounts, subscription purchases, wallet credits,
              and refund records.
            </li>
            <li>UPI IDs, net banking session identifiers, and wallet balance information.</li>
          </ul>

          <h3 className="font-medium mt-4">1.4 Usage Information:</h3>
          <ul className="list-disc list-inside text-gray-700">
            <li>
              Details of your visits, including access times, pages viewed, and actions taken within
              the application.
            </li>
            <li>IP address and device information.</li>
          </ul>

          <h3 className="font-medium mt-4">1.5 Cookies and Tracking Technologies:</h3>
          <p className="text-gray-700">
            We use cookies to improve your experience, such as remembering your login session.
          </p>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">
            2. How We Use Your Information
          </h2>
          <p className="text-gray-700">We use the collected information to:</p>
          <ul className="list-disc list-inside text-gray-700">
            <li>Provide, maintain, and improve the functionality of WorkLeisure.</li>
            <li>Facilitate account creation, login, and personalization.</li>
            <li>
              Process payments, issue refunds, and manage wallet credits and subscription billing.
            </li>
            <li>Communicate with you about updates, promotions, or issues.</li>
            <li>Monitor and analyze usage trends for performance improvements.</li>
            <li>Ensure compliance with legal obligations.</li>
          </ul>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">3. Sharing Your Information</h2>
          <p className="text-gray-700">
            We do not sell, trade, or rent your personal information to third parties. However, we
            may share your data in the following cases:
          </p>
          <ul className="list-disc list-inside text-gray-700">
            <li>
              <strong>With Payment Processors:</strong> We share necessary transaction data with
              Razorpay to process payments, subscriptions, and refunds securely.
            </li>
            <li>
              <strong>With Service Providers:</strong> To perform certain business-related functions,
              such as hosting and analytics.
            </li>
            <li>
              <strong>With Your Consent:</strong> When you authorize us to share your information.
            </li>
            <li>
              <strong>For Legal Obligations:</strong> To comply with laws or respond to lawful
              requests from public authorities.
            </li>
          </ul>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">
            4. Cancellation &amp; Refund Policy
          </h2>
          <p className="text-gray-700 mb-3">
            WorkLeisure allows users to cancel workspace bookings subject to the following
            conditions:
          </p>

          <h3 className="font-medium mt-4 mb-2">4.1 Cancellation Window</h3>
          <ul className="list-disc list-inside text-gray-700">
            <li>
              <strong>No refund</strong> if cancelled less than 2 hours before the booking start
              time.
            </li>
            <li>
              If cancelled at least 2 hours before the start time, you may choose between a{' '}
              <strong>cash refund</strong> or <strong>wallet credit refund</strong>.
            </li>
          </ul>

          <h3 className="font-medium mt-4 mb-2">4.2 Cash Refund (Time-Tiered)</h3>
          <p className="text-gray-700 mb-2">
            Cash refunds are calculated as a percentage of the amount paid, based on how far in
            advance you cancel:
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

          <h3 className="font-medium mt-4 mb-2">4.3 Wallet Credit Refund (Flat Slab)</h3>
          <p className="text-gray-700 mb-2">
            Alternatively, you may opt for wallet credits regardless of cancellation timing (as long
            as it is at least 2 hours before start). The credit amount is based on the amount
            originally paid:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-700 border border-gray-200 rounded-lg">
              <thead className="bg-teal-50 text-teal-700">
                <tr>
                  <th className="px-4 py-2 border-b">Amount Paid</th>
                  <th className="px-4 py-2 border-b">Wallet Credit</th>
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
            Wallet credits never expire and can be used towards future bookings.
          </p>

          <h3 className="font-medium mt-4 mb-2">4.4 Subscriptions</h3>
          <p className="text-gray-700">
            Subscription plans (Day Pass, Weekly, Monthly) are non-refundable once activated. Unused
            hours within a subscription period do not carry over. Subscribers may cancel future
            renewals at any time, which will take effect at the end of the current billing period.
          </p>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">5. Your Rights and Choices</h2>
          <p className="text-gray-700">You have the following rights regarding your information:</p>
          <ul className="list-disc list-inside text-gray-700">
            <li>
              <strong>Access and Update:</strong> You can access and update your personal details
              via your account settings.
            </li>
            <li>
              <strong>Data Deletion:</strong> Request the deletion of your data by contacting us.
            </li>
            <li>
              <strong>Opt-Out:</strong> Opt out of receiving promotional communications by
              unsubscribing through the email link.
            </li>
          </ul>
        </section>

        <hr className="border-gray-300 my-6" />

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">6. Data Retention</h2>
          <p className="text-gray-700">
            We retain your personal information for as long as necessary to provide our services,
            comply with legal obligations, resolve disputes, and enforce our agreements. Payment
            transaction records are retained as required by applicable financial regulations.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">7. Data Security</h2>
          <p className="text-gray-700">
            We implement appropriate technical and organizational measures to safeguard your personal
            information. All payment transactions are processed through Razorpay's PCI-DSS compliant
            infrastructure. However, no online service can guarantee absolute security.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">8. Third-Party Links</h2>
          <p className="text-gray-700">
            WorkLeisure may contain links to third-party websites. We are not responsible for the
            privacy practices of these external sites and encourage you to review their policies.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">9. Updates to This Policy</h2>
          <p className="text-gray-700">
            We may update this Privacy Policy from time to time. Any changes will be effective upon
            posting the revised policy. We encourage you to review this page periodically.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-teal-500">10. Contact Us</h2>
          <p className="text-gray-700">
            If you have any questions about this Privacy Policy, please contact us at:
          </p>
          <ul className="list-disc list-inside text-gray-700">
            <li>Email: info@workleisure.in</li>
            <li>Phone: +91 7877531410</li>
          </ul>
          <p className="text-gray-700 mt-4">
            Thank you for trusting WorkLeisure. Your privacy is our priority.
          </p>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
