import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Navigate } from 'react-router-dom';
import Home from "./pages/Home";
import Register from "./pages/Register";
import SignIn from "./pages/SignIn";
import AdminDashboard from "./pages/AdminDashboard";
import AboutUs from "./pages/AboutUs";
import CreateMenuItem from "./features/Restaurant Manager/Menu/CreateMenuItem";
import MenuItemsDetails from "./features/Restaurant Manager/Menu/MenuItemsDetails";
import CreateAmenities from "./features/Restaurant Manager/Amenities/CreateAmenities";
import CreateSpace from "./features/Restaurant Manager/Spacetype/CreateSpace";
import MenuManagement from "./features/Restaurant Manager/Menu/MenuManagement";
import AmenitiesManagement from "./features/Restaurant Manager/Amenities/AmenitiesManagement";
import SpacesManagement from "./features/Restaurant Manager/Spacetype/SpacesManagement";
import Dashboard_UI from "./pages/Dashboard_UI";
import AmenityDetails from "./features/Restaurant Manager/Amenities/AmenityDetails";
import Profile from "./features/Restaurant Manager/Profile/Profile";
import SpaceDetails from "./features/Restaurant Manager/Spacetype/SpaceDetails";
import Reservations from "./pages/Reservations";
import Tables from "./pages/Tables";
import FeedbackSuggestion from "./pages/FeedbackSuggestion";
import Audit from './pages/Audit';
import AdminPortalDashboard from "./features/Admin Portal/AdminPortalDashBoard";
import AdminPortalLayout from "./features/Admin Portal/AppLayout";
import RestaurantAudits from "./features/Admin Portal/Audit/RestaurantsAudits";
import UserManagement from "./features/Admin Portal/Users/UserManagement";
import AdminPortalRestaurant from "./features/Admin Portal/Restaurants/AdminPortalRestaurant";
import ErrorPage from "./pages/Error";
import ComingSoon from "./pages/ComingSoon";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/error",
    element: <ErrorPage />,
  },
  {
    path: "/about",
    element: <AboutUs />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/auth/login",
    element: <SignIn />,
  },
  {
    path: "/underConstruction",
    element: <ComingSoon />
  },
  {
    path: "/restaurant_manager",
    element: <AdminDashboard />,
    children: [
      {
        path: "",
        element: <Dashboard_UI />,
      },
      {
        path: "profile",
        element: <Profile />,
      },
      {
        path: "menu",
        element: <MenuManagement />,
      },
      {
        path: "CreateMenuItem",
        element: <CreateMenuItem />,
      },
      {
        path: "menuItemsDetails/:id",
        element: <MenuItemsDetails />,
      },
      {
        path: "amenity",
        element: <AmenitiesManagement />,
      },
      {
        path: "CreateAmenity",
        element: <CreateAmenities />,
      },
      {
        path: "AmenityDetails/:id",
        element: <AmenityDetails />,
      },
      {
        path: "Space",
        element: <SpacesManagement />,
      },
      {
        path: "CreateSpace",
        element: <CreateSpace />,
      },
      {
        path: "SpaceDetails/:id",
        element: <SpaceDetails />,
      },
      {
        path: "reservations",
        element: <Reservations />,
      },
      {
        path: "tableManagement",
        element: <Tables />,
      },
      {
        path: "FeedbackSuggestion",
        element: <FeedbackSuggestion />,
      },
      {
        path: "Audit",
        element: <Audit />,
      },
    ],
  },

  {
    path: "/admin",
    element: <AdminPortalLayout />,
    children: [
      { path: "", element: <Navigate to="/admin/dashboard" /> },
      { path: "dashboard", element: <AdminPortalDashboard /> },
      { path: "restaurantAudits", element: <RestaurantAudits /> },
      { path: "usersManagement", element: <UserManagement /> },
      { path: "restaurants", element: <AdminPortalRestaurant /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
