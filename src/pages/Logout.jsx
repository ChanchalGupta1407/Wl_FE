import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useLogoutMutation } from "../services/Restaurant Manager/auth/authApiSlice";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { resetState as authResetState } from "../services/Restaurant Manager/auth/authSlice";

const Logout = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [logout, { isLoading, error }] = useLogoutMutation();

    useEffect(() => {
        const performLogout = async () => {
            try {
                await logout().unwrap();
                toast.success("Logout successful!");
                dispatch(authResetState());
                navigate("/signin"); // Redirect on success
            } catch (err) {
                toast.error("Logout failed");
            }
        };

        performLogout();
    }, [dispatch, logout, navigate]);

    useEffect(() => {
        if (error) {
            const errorMessage = error?.data?.message || "Logout failed";
            toast.error(errorMessage);
        }
    }, [error]);

    return (
        <div className="relative flex items-center justify-center min-h-screen">
            {/* Blurred Background Image */}
            <div className="sidebar-background absolute inset-0 bg-cover bg-center blur-sm"></div>

            {/* Loading Spinner */}
            <div className="relative mt-12 mb-12 bg-white bg-opacity-90 backdrop-blur-md p-10 rounded-lg shadow-lg w-full max-w-md border-2 border-teal-600 hover:border-teal-400 hover:shadow-black hover:shadow-2xl">
                <h2 className="text-3xl font-bold text-center mb-4">Logging out...</h2>
                {isLoading && <div className="loader">Loading...</div>}
            </div>
            <ToastContainer />
        </div>
    );
};

export default Logout;
