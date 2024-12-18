import { useNavigate } from "react-router-dom";

const TermsConditions = () => {
    const navigate = useNavigate();
    return (
        <div className="font-sans">
            {/* Header Section */}
            <header
                className="relative w-full h-36 lg:h-48 bg-cover bg-center"
                style={{
                    backgroundImage:
                        'url("https://images.unsplash.com/photo-1445116572660-236099ec97a0?q=80&w=2942&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D")',
                }}
            >
                {/* Black Overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-50"></div>

                {/* Content inside Header */}
                <div className="relative flex items-center justify-between h-full px-8 rounded-lg">
                    {/* Back Button */}
                    <button
                        className="absolute top-2 left-2 text-white  hover:bg-gray-700 px-4 py-2 rounded-lg text-sm xl:text-lg"
                        onClick={() => navigate("/")} // Use `useNavigate` if using React Router
                    >
                        ← Back
                    </button>

                    {/* Logo */}
                    <img
                        src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/latestLogo.png"
                        alt="WorkLeisure Logo"
                        className="h-14 lg:h-20 rounded-[50%]"
                    />

                    {/* Title */}
                    <h1 className="text-white text-2xl lg:text-6xl font-bold">Terms & Conditions</h1>
                </div>
            </header>

            <div className="p-8">
                <section className="mb-6">
                    <h1 className="text-2xl font-semibold text-teal-500">Introduction</h1>
                    <p className="text-gray-700">Last Updated: 18 December, 2024</p>
                    <p className="text-gray-700 mt-4">
                        Welcome to WorkLeisure! These Terms and Conditions govern your use of our mobile application and website
                        (collectively, the "Service") provided by WorkLeisure ("we," "us," or "our").
                    </p>
                    <p className="text-gray-700 mt-2">
                        By accessing or using the Service, you agree to be bound by these Terms. If you do not agree, please do not
                        use the Service.
                    </p>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">1. Definitions</h2>
                    <ul className="list-disc list-inside text-gray-700">
                        <li>
                            <strong>Service:</strong> Refers to the mobile application, website, and associated services provided by WorkLeisure.
                        </li>
                        <li>
                            <strong>User:</strong> Refers to any person who registers, accesses, or uses the Service.
                        </li>
                        <li>
                            <strong>Vendor:</strong> Refers to businesses or venues that list their workspaces on our Service.
                        </li>
                    </ul>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">2. Registration and Account</h2>
                    <ul className="list-disc list-inside text-gray-700">
                        <li>You must be at least 18 years old to create an account.</li>
                        <li>You agree to provide accurate and complete information during registration.</li>
                        <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
                        <li>
                            We reserve the right to suspend or terminate your account for any breach of these Terms.
                        </li>
                    </ul>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">3. Services Offered</h2>
                    <p className="text-gray-700">
                        WorkLeisure connects users with curated workspaces in cafes, restaurants, and other venues offering
                        high-speed internet and other amenities. Our platform allows:
                    </p>
                    <ul className="list-disc list-inside text-gray-700 mt-2">
                        <li>Users to search for and book workspaces.</li>
                        <li>Vendors to list their venues and services.</li>
                    </ul>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">4. Payments and Refunds</h2>
                    <ul className="list-disc list-inside text-gray-700">
                        <li>Payments made through our platform are processed securely via Razorpay.</li>
                        <li>All fees are displayed clearly before confirmation of booking.</li>
                        <li>Refunds, if applicable, will be processed according to our Refund Policy.</li>
                    </ul>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">5. User Responsibilities</h2>
                    <ul className="list-disc list-inside text-gray-700">
                        <li>You agree to use the Service responsibly and legally.</li>
                        <li>You shall not misuse or abuse the workspaces or the platform.</li>
                        <li>You are responsible for any damage caused during your use of listed venues.</li>
                    </ul>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">6. Vendor Responsibilities</h2>
                    <ul className="list-disc list-inside text-gray-700">
                        <li>Vendors are responsible for the accuracy of their listings.</li>
                        <li>Vendors must ensure that their amenities meet the descriptions provided on the Service.</li>
                    </ul>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">7. Termination of Service</h2>
                    <p className="text-gray-700">
                        We reserve the right to suspend or terminate access to the Service for any user or vendor at our sole
                        discretion if they violate these Terms.
                    </p>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">8. Privacy Policy</h2>
                    <p className="text-gray-700">
                        Your use of the Service is subject to our Privacy Policy, which outlines how we collect, use, and protect
                        your personal data.
                    </p>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">9. Limitation of Liability</h2>
                    <p className="text-gray-700">
                        To the fullest extent permitted by law, WorkLeisure shall not be liable for any indirect, incidental, or
                        consequential damages arising from your use of the Service.
                    </p>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">10. Governing Law</h2>
                    <p className="text-gray-700">
                        These Terms are governed by the laws of India. Any disputes arising from these Terms shall be subject to
                        the exclusive jurisdiction of the courts of [City, State].
                    </p>
                </section>

                <hr className="border-gray-300 my-6" />

                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-2 text-teal-500">11. Contact Us</h2>
                    <p className="text-gray-700">If you have any questions or concerns, please contact us at:</p>
                    <ul className="list-disc list-inside text-gray-700 mt-2">
                        <li>Email: support@workleisure.com</li>
                        <li>Phone: +91 78775 31410</li>
                    </ul>
                </section>
            </div>


        </div>
    );
};

export default TermsConditions;
