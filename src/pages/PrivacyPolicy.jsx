import { useNavigate } from "react-router-dom";

const PrivacyPolicy = () => {
    const navigate = useNavigate();
    return (
        <div className="font-sans">
            {/* Header Section */}
            <header
                className="relative w-full h-fit bg-cover bg-center py-4"
                // style={{
                //     backgroundImage:
                //         'url("https://images.unsplash.com/photo-1445116572660-236099ec97a0?q=80&w=2942&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D")',
                // }}
            >
                {/* Black Overlay */}
                {/* <div className="absolute inset-0 bg-black bg-opacity-50"></div> */}

                {/* Content inside Header */}
                <div className="relative flex items-center justify-between h-full px-8 rounded-lg">
                    {/* Back Button */}
                    <button
                        className=" text-white  hover:bg-gray-700 px-4 py-2 rounded-lg text-sm xl:text-lg"
                        onClick={() => navigate("/")} // Use `useNavigate` if using React Router
                    >
                        ← Back
                    </button>

                    {/* Logo */}
                    {/* <img
                        src="https://workleisure-entity-fe.s3.ap-south-1.amazonaws.com/latestLogo.png"
                        alt="WorkLeisure Logo"
                        className="h-14 lg:h-20 rounded-[50%]"
                    /> */}

                    {/* Title */}
                    <h1 className="text-white text-2xl  font-bold">Privacy Policy</h1>
                </div>
            </header>

            <div className="p-8 bg-white">
                <section className="mb-6 ">
                
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">Introduction</h2>
                    <p className="text-gray-700">
                        Welcome to WorkLeisure. Your privacy is critically important to us, and we are committed
                        to protecting it. This Privacy Policy explains how we collect, use, and safeguard your
                        information when you use our web application ("WorkLeisure," "we," "our," or "us").
                    </p>
                    <p className="text-gray-700 mt-2">
                        By accessing or using WorkLeisure, you agree to the terms of this Privacy Policy.
                        If you do not agree, please refrain from using the application.
                    </p>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">1. Information We Collect</h2>
                    <p className="text-gray-700">We may collect and process the following types of information:</p>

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

                    <h3 className="font-medium mt-4">1.3 Usage Information:</h3>
                    <ul className="list-disc list-inside text-gray-700">
                        <li>Details of your visits, including access times, pages viewed, and actions taken within the application.</li>
                        <li>IP address and device information.</li>
                    </ul>

                    <h3 className="font-medium mt-4">1.4 Cookies and Tracking Technologies:</h3>
                    <p className="text-gray-700">
                        We use cookies to improve your experience, such as remembering your login session.
                    </p>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">2. How We Use Your Information</h2>
                    <p className="text-gray-700">We use the collected information to:</p>
                    <ul className="list-disc list-inside text-gray-700">
                        <li>Provide, maintain, and improve the functionality of WorkLeisure.</li>
                        <li>Facilitate account creation, login, and personalization.</li>
                        <li>Communicate with you about updates, promotions, or issues.</li>
                        <li>Monitor and analyze usage trends for performance improvements.</li>
                        <li>Ensure compliance with legal obligations.</li>
                    </ul>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">3. Sharing Your Information</h2>
                    <p className="text-gray-700">
                        We do not sell, trade, or rent your personal information to third parties. However, we may
                        share your data in the following cases:
                    </p>
                    <ul className="list-disc list-inside text-gray-700">
                        <li>
                            <strong>With Service Providers:</strong> To perform certain business-related functions, such as hosting and analytics.
                        </li>
                        <li>
                            <strong>With Your Consent:</strong> When you authorize us to share your information.
                        </li>
                        <li>
                            <strong>For Legal Obligations:</strong> To comply with laws or respond to lawful requests from public authorities.
                        </li>
                    </ul>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">4. Your Rights and Choices</h2>
                    <p className="text-gray-700">You have the following rights regarding your information:</p>
                    <ul className="list-disc list-inside text-gray-700">
                        <li>
                            <strong>Access and Update:</strong> You can access and update your personal details via your account settings.
                        </li>
                        <li>
                            <strong>Data Deletion:</strong> Request the deletion of your data by contacting us.
                        </li>
                        <li>
                            <strong>Opt-Out:</strong> Opt out of receiving promotional communications by unsubscribing through the email link.
                        </li>
                    </ul>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500 text-teal-500">5. Data Retention</h2>
                    <p className="text-gray-700">
                        We retain your personal information for as long as necessary to provide our services,
                        comply with legal obligations, resolve disputes, and enforce our agreements.
                    </p>
                </section>

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">6. Data Security</h2>
                    <p className="text-gray-700">
                        We implement appropriate technical and organizational measures to safeguard your personal
                        information. However, no online service can guarantee absolute security.
                    </p>
                </section>

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">7. Third-Party Links</h2>
                    <p className="text-gray-700">
                        WorkLeisure may contain links to third-party websites. We are not responsible for the
                        privacy practices of these external sites and encourage you to review their policies.
                    </p>
                </section>

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">8. Updates to This Policy</h2>
                    <p className="text-gray-700">
                        We may update this Privacy Policy from time to time. Any changes will be effective
                        upon posting the revised policy. We encourage you to review this page periodically.
                    </p>
                </section>

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">9. Contact Us</h2>
                    <p className="text-gray-700">If you have any questions about this Privacy Policy, please contact us at:</p>
                    <ul className="list-disc list-inside text-gray-700">
                        <li>Email: support@deotechsolutions.com</li>
                        <li>Phone: +91 78775 31410</li>
                    </ul>
                    <p className="text-gray-700 mt-4">Thank you for trusting WorkLeisure. Your privacy is our priority.</p>
                </section>
            </div>

        </div>
    );
};

export default PrivacyPolicy;
