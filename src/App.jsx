import React from "react";
import { Routes, Route } from "react-router-dom";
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
import Admin from "./features/Admin Portal/Admin";
import Reservations from "./pages/Reservations";
import Tables from "./pages/Tables";
import FeedbackSuggestion from "./pages/FeedbackSuggestion";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<AboutUs />} />
      <Route path="/register" element={<Register />} />
      <Route path="/signin" element={<SignIn />} />
      <Route path="/restaurant_manager" element={<AdminDashboard />}>
        <Route path="" element={<Dashboard_UI />} />
        <Route path="profile" element={<Profile />} />
        <Route path="menu" element={<MenuManagement />} />
        <Route path="CreateMenuItem" element={<CreateMenuItem />} />
        <Route path="menuItemsDetails/:id" element={<MenuItemsDetails />} />
        <Route path="amenity" element={<AmenitiesManagement />} />
        <Route path="CreateAmenity" element={<CreateAmenities />} />
        <Route path="AmenityDetails/:id" element={<AmenityDetails />} />
        <Route path="Space" element={<SpacesManagement />} />
        <Route path="CreateSpace" element={<CreateSpace />} />
        <Route path="SpaceDetails/:id" element={<SpaceDetails />} />
        <Route path="reservations" element={<Reservations />} />
        <Route path="tableManagement" element={<Tables />} />
        <Route path="FeedbackSuggestion" element={<FeedbackSuggestion />} />
      </Route>
      <Route path="/admin" element={<Admin />}></Route>
    </Routes>
  );
=======
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Register from './pages/Register';
import SignIn from './pages/SignIn';
import AdminDashboard from './pages/AdminDashboard';
import AboutUs from './pages/AboutUs';
import CreateMenuItem from './features/Restaurant Manager/Menu/CreateMenuItem';
import MenuItemsDetails from './features/Restaurant Manager/Menu/MenuItemsDetails';
import CreateAmenities from './features/Restaurant Manager/Amenities/CreateAmenities';
import CreateSpace from './features/Restaurant Manager/Spacetype/CreateSpace';
import MenuManagement from './features/Restaurant Manager/Menu/MenuManagement';
import AmenitiesManagement from './features/Restaurant Manager/Amenities/AmenitiesManagement';
import SpacesManagement from './features/Restaurant Manager/Spacetype/SpacesManagement';
import Dashboard_UI from './pages/Dashboard_UI';
import AmenityDetails from './features/Restaurant Manager/Amenities/AmenityDetails';
import Profile from './features/Restaurant Manager/Profile/Profile';
import SpaceDetails from './features/Restaurant Manager/Spacetype/SpaceDetails';
import Admin from './features/Admin Portal/Admin';
import Reservations from './pages/Reservations';
import Tables from './pages/Tables';
import FeedbackSuggestion from './pages/FeedbackSuggestion';
import Audit from './pages/Audit';

const App = () => {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/register" element={<Register />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/restaurant_manager" element={<AdminDashboard />}>
                <Route path="" element={<Dashboard_UI/>} />
                <Route path="profile" element={<Profile/>} />
                <Route path="menu" element={<MenuManagement />} />
                <Route path='CreateMenuItem' element={<CreateMenuItem/>} />
                <Route path='menuItemsDetails/:id' element={<MenuItemsDetails/>} />
                <Route path="amenity" element={<AmenitiesManagement />} />
                <Route path="CreateAmenity" element={<CreateAmenities/>} />
                <Route path='AmenityDetails/:id' element={<AmenityDetails/>} />
                <Route path="Space" element={<SpacesManagement />} />
                <Route path='CreateSpace' element={<CreateSpace/>} />
                <Route path='SpaceDetails/:id' element={<SpaceDetails/>} />
                <Route path="reservations" element={<Reservations/>}/>
                <Route path="tableManagement" element={<Tables/>}/>
                <Route path="FeedbackSuggestion" element={<FeedbackSuggestion/>}/>
                <Route path="Audit" element={<Audit/>}/>



            </Route>
            <Route path="/admin" element={<Admin/>}></Route>
        </Routes>
    );
};

export default App;
