import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Welcome from "./pages/welcome";
import StudentSignIn from "./pages/StudentSignIn";
import StudentDetails from "./pages/StudentDetails";
import StudentDashboard from "./pages/StudentDashboard";
import StaffLogin from "./pages/StaffLogin";
import SubmitLaundry from "./pages/SubmitLaundry";

import JeansUpload from "./pages/JeansUpload";
import PantUpload from "./pages/PantUpload";
import PyjamaUpload from "./pages/PyjamaUpload";
import TShirtUpload from "./pages/TShirtUpload";
import ShirtUpload from "./pages/ShirtUpload";
import KurtaSalwarUpload from "./pages/KurtaSalwarUpload";
import SkirtUpload from "./pages/SkirtUpload";
import DupattaUpload from "./pages/DupattaUpload";
import BedsheetUpload from "./pages/BedsheetUpload";
import PillowCoverUpload from "./pages/PillowCoverUpload";
import TowelUpload from "./pages/TowelUpload";
import TurbanUpload from "./pages/TurbanUpload";
import UpperHoodUpload from "./pages/UpperHoodUpload";
import ShortsUpload from "./pages/ShortsUpload";

import Receipt from "./pages/Receipt";
import RaiseComplaint from "./pages/RaiseComplaint";
import Notifications from "./pages/Notifications";
import ComplaintSuccess from "./pages/ComplaintSuccess";
import ViewHistory from "./pages/ViewHistory";
import EditProfile from "./pages/EditProfile";
import ViewComplaints from "./pages/ViewComplaints";
import ComplaintDetails from "./pages/ComplaintDetails";
import DigitalReceipt from "./pages/DigitalReceipt";

import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminSchedule from "./pages/AdminSchedule";
import LaundrySubmitted from "./pages/LaundrySubmitted";
import SendNotification from "./pages/SendNotification";
import UnidentifiedClothes from "./pages/UnidentifiedClothes";
import AdminViewHistory from "./pages/AdminViewHistory";
import ResolveComplaints from "./pages/ResolveComplaints";
import Students from "./pages/Students";
import Hostels from "./pages/Hostels";
import AdminComplaints from "./pages/AdminComplaints";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Welcome Page */}
        <Route path="/" element={<Welcome />} />

        {/* Student Routes */}
        <Route
          path="/student-signin"
          element={<StudentSignIn />}
        />

        <Route
          path="/student-details"
          element={<StudentDetails />}
        />

        <Route
          path="/student-dashboard"
          element={<StudentDashboard />}
        />

        <Route
          path="/staff-login"
          element={<StaffLogin />}
        />

        <Route
          path="/submit-laundry"
          element={<SubmitLaundry />}
        />

        {/* Clothes Upload Routes */}
        <Route
          path="/jeans-upload"
          element={<JeansUpload />}
        />

        <Route
          path="/pant-upload"
          element={<PantUpload />}
        />

        <Route
          path="/pyjama-upload"
          element={<PyjamaUpload />}
        />

        <Route
          path="/tshirt-upload"
          element={<TShirtUpload />}
        />

        <Route
          path="/shirt-upload"
          element={<ShirtUpload />}
        />

        <Route
          path="/kurta-upload"
          element={<KurtaSalwarUpload />}
        />

        <Route
          path="/skirt-upload"
          element={<SkirtUpload />}
        />

        <Route
          path="/dupatta-upload"
          element={<DupattaUpload />}
        />

        <Route
          path="/bedsheet-upload"
          element={<BedsheetUpload />}
        />

        <Route
          path="/pillow-upload"
          element={<PillowCoverUpload />}
        />

        <Route
          path="/towel-upload"
          element={<TowelUpload />}
        />

        <Route
          path="/turban-upload"
          element={<TurbanUpload />}
        />

        <Route
          path="/upper-upload"
          element={<UpperHoodUpload />}
        />

        <Route
          path="/shorts-upload"
          element={<ShortsUpload />}
        />

        {/* Student Other Pages */}
        <Route
          path="/receipt"
          element={<Receipt />}
        />

        <Route
          path="/raise-complaint"
          element={<RaiseComplaint />}
        />

        <Route
          path="/complaints"
          element={<RaiseComplaint />}
        />

        <Route
          path="/digital-receipt"
          element={<DigitalReceipt />}
        />

        <Route
          path="/notifications"
          element={<Notifications />}
        />

        <Route
          path="/complaint-success"
          element={<ComplaintSuccess />}
        />

        <Route
          path="/view-history"
          element={<ViewHistory />}
        />

        <Route
          path="/edit-profile"
          element={<EditProfile />}
        />

        <Route
          path="/view-complaints"
          element={<ViewComplaints />}
        />

        <Route
          path="/complaint-details"
          element={<ComplaintDetails />}
        />

        {/* ================= ADMIN ROUTES ================= */}

        <Route
          path="/admin-login"
          element={<AdminLogin />}
        />

        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="/admin-schedule"
          element={<AdminSchedule />}
        />

        <Route
          path="/laundry-management"
          element={<LaundrySubmitted />}
        />

        <Route
          path="/resolve-complaints"
          element={<ResolveComplaints />}
        />

        <Route
          path="/admin-view-history"
          element={<AdminViewHistory />}
        />

        <Route
          path="/unidentified-clothes"
          element={<UnidentifiedClothes />}
        />

        <Route
          path="/send-notification"
          element={<SendNotification />}
        />
        <Route
          path="/students"
          element={<Students />}
        />
        <Route
          path="/hostels"
          element={<Hostels />}
        />
        <Route
          path="/admin-complaints"
          element={<AdminComplaints />}
        />
        <Route
          path="/reports"
          element={<Reports />}
        />
        <Route path="/settings" element={<Settings />} />
      </Routes>

    </BrowserRouter>
  );
}

export default App;
