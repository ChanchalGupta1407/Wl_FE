import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Register from './pages/Register';
import SignIn from './pages/SignIn';
import AdminDashboard from './pages/AdminDashboard';
import AboutUs from './pages/AboutUs';
import CreateMenuItem from './components/CreateMenuItem';
import MenuItemsDetails from './components/MenuItemsDetails';
import CreateAmenities from './components/CreateAmenities';
import CreateSpace from './components/CreateSpace';
import MenuManagement from './components/MenuManagement';
import AmenitiesManagement from './components/AmenitiesManagement';
import SpacesManagement from './components/SpacesManagement';
import Dashboard_UI from './components/Dashboard_UI';
import AmenityDetails from './components/AmenityDetails';
import Profile from './components/Profile';
import SpaceDetails from './components/SpaceDetails';
import Admin from './components/Admin';
import Reservations from './components/Reservations';
import Tables from './pages/Tables';
import FeedbackSuggestion from './pages/FeedbackSuggestion';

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


            </Route>
            <Route path="/admin" element={<Admin/>}></Route>
        </Routes>
    );
};

export default App;
