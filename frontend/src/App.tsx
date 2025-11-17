import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from "react-router-dom"
import { AuthProvider } from "./contexts/AuthContext";
import Root from "./layouts/Root";
import AdminLayout from "./layouts/AdminLayout";
import Home from "./pages/Home";
import About from "./pages/About";
import Tutorials from "./pages/Tutorials";
import Services from "./pages/Services";
import Jobs from "./pages/Jobs";
import ContactUs from "./pages/ContactUs";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import TutorialEnrollment from "./pages/TutorialEnrollment";
import ServiceBooking from "./pages/ServiceBooking";
import JobApplication from "./pages/JobApplication";
import Dashboard from "./pages/admin/Dashboard";
import TutorialsManagement from "./pages/admin/TutorialsManagement";
import ServicesManagement from "./pages/admin/ServicesManagement";
import JobsManagement from "./pages/admin/JobsManagement";
import UsersManagement from "./pages/admin/UsersManagement";
import MessagesManagement from "./pages/admin/MessagesManagement";
import ApplicationsManagement from "./pages/admin/ApplicationsManagement";
import EnrollmentsManagement from "./pages/admin/EnrollmentsManagement";
import BookingsManagement from "./pages/admin/BookingsManagement";
import AddEditTutorial from "./pages/admin/AddEditTutorial";
import AddEditService from "./pages/admin/AddEditService";
import AddEditJob from "./pages/admin/AddEditJob";
import UserDetail from "./pages/admin/UserDetail";
import EnrollmentDetail from "./pages/admin/EnrollmentDetail";
import ApplicationDetail from "./pages/admin/ApplicationDetail";
import MessageDetail from "./pages/admin/MessageDetail";
import BookingDetail from "./pages/admin/BookingDetail";
import JobDetail from "./pages/admin/JobDetail";
import Settings from "./pages/admin/Settings";


const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      {/* Public Routes */}
      <Route element={<Root />}>
        <Route index  path="/"                       element={<Home                />} />
        <Route        path="/about"                  element={<About               />} />
        <Route        path="/tutorials"              element={<Tutorials           />} />
        <Route        path="/tutorials/enroll"       element={<TutorialEnrollment  />} />
        <Route        path="/services"               element={<Services            />} />
        <Route        path="/services/book"          element={<ServiceBooking      />} />
        <Route        path="/jobs"                   element={<Jobs                />} />
        <Route        path="/jobs/apply"             element={<JobApplication      />} />
        <Route        path="/contact"                element={<ContactUs           />} />
        <Route        path="/login"                  element={<Login               />} />
        <Route        path="/signup"                 element={<Signup              />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index                           element={<Dashboard              />} />
        <Route path="tutorials"                element={<TutorialsManagement    />} />
        <Route path="tutorials/add"            element={<AddEditTutorial        />} />
        <Route path="tutorials/edit/:id"       element={<AddEditTutorial        />} />
        <Route path="services"                 element={<ServicesManagement     />} />
        <Route path="services/add"             element={<AddEditService         />} />
        <Route path="services/edit/:id"        element={<AddEditService         />} />
        <Route path="jobs"                     element={<JobsManagement         />} />
        <Route path="jobs/add"                 element={<AddEditJob             />} />
        <Route path="jobs/edit/:id"            element={<AddEditJob             />} />
        <Route path="jobs/:id"                 element={<JobDetail              />} />
        <Route path="users"                    element={<UsersManagement        />} />
        <Route path="users/:id"                element={<UserDetail             />} />
        <Route path="messages"                 element={<MessagesManagement     />} />
        <Route path="messages/:id"             element={<MessageDetail          />} />
        <Route path="applications"             element={<ApplicationsManagement />} />
        <Route path="applications/:id"         element={<ApplicationDetail      />} />
        <Route path="bookings"                 element={<BookingsManagement     />} />
        <Route path="bookings/:id"             element={<BookingDetail          />} />
        <Route path="enrollments"              element={<EnrollmentsManagement  />} />
        <Route path="enrollments/:id"          element={<EnrollmentDetail       />} />
        <Route path="settings"                 element={<Settings               />} />
      </Route>
    </>
  )
);


const App = () => {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}

export default App
