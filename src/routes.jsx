import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Route, Routes, Navigate, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { CircularProgress } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import AppRoutes from './router/AppRoutes';
import { ProjectProvider } from './contexts/ProjectContext';
import { SubscriptionProvider } from './router/subscription';
import { useAuth } from './utils/AuthContext';
import axiosInstance from './utils/axiosInstance';

import logo from './assets/vbuilderlogo.png';
import Profile from './pages/profile';
import QuestionExamplesPage from './pages/ExampleQuestionsPage';

// Lazy imports
const Login = lazy(() => import('./pages/Login'));
const SignUp = lazy(() => import('./pages/SignUp'));
const LandingPage = lazy(() => import('./components/LandingPage'));
const CreateOrganization = lazy(() => import('./pages/createOrganization'));
const ForgotPassword = lazy(() => import('./pages/Forgot-password'));
const ResetPassword = lazy(() => import('./pages/Reset-password'));
const Payments = lazy(() => import('./pages/payments'));
const ActivateAccount = lazy(() => import('./pages/activate-account'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Home = lazy(() => import('./pages/Home'));
const Users = lazy(() => import('./pages/Users'));
const QuestionsSetting = lazy(() => import('./pages/QuestionsSetting'));
const QuestionDetails = lazy(() => import('./pages/Questiondetails'));
const ViewQuestion = lazy(() => import('./pages/ViewQuestion'));
const EditQuestions = lazy(() => import('./components/EditQuiz'));
const Submissions = lazy(() => import('./pages/Submissions'));
const Organization = lazy(() => import('./pages/Organization'));
const Subscription = lazy(() => import('./pages/Subscription'));
const QuestionTypePage = lazy(() => import('./pages/QuestionTypePage'));
const AiAssistant = lazy(() => import('./pages/AiAssistant'));
const Certifications = lazy(() => import('./pages/Certifications'));
const Notification = lazy(() => import('./components/Notification'));
const PendingMarking = lazy(() => import('./components/questions/pendingMarking'));
const Logout = lazy(() => import('./pages/Logout'));
const StudentResults = lazy(() => import('./pages/StudentResults'));

const App = () => {
  const [loading, setLoading] = useState(true);
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const userData = Cookies.get('user_data') ? JSON.parse(Cookies.get('user_data')) : null;
    if (userData) {
      setUser(userData);
    }
    setTimeout(() => setLoading(false), 1000);
  }, [setUser]);

  const handleLogout = useCallback(async () => {
    try {
      await axiosInstance.post('auth/logout');
    } catch {
      // Error is not used but we still want to show a toast
      toast.error('Failed to log out. Please try again.');
    } finally {
      ['user_data', 'access_token', 'refresh_token'].forEach(Cookies.remove);
      ['user_data', 'access_token', 'refresh_token'].forEach(name => {
        Cookies.remove(name, { domain: '.vlearned.com', path: '/' });
      });

      setUser(null);
      navigate('/login', { replace: true });
    }
  }, [setUser, navigate]);

  if (loading) {
    return (
      <div className="flex h-screen w-full justify-center items-center bg-amber-100">
        <CircularProgress size={36} aria-label="Loading..." />
      </div>
    );
  }

  return (
    <ProjectProvider>
      <SubscriptionProvider>
        <Suspense fallback={
          <div className="flex h-screen w-full justify-center items-center">
            <CircularProgress size={36} aria-label="Loading page..." />
          </div>
        }>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage handleLogout={handleLogout} />} />
            <Route path="/login" element={<Login logo={logo} />} />
            <Route path="/sign-up" element={<SignUp logo={logo} />} />
            <Route path="/forgotpassword" element={<ForgotPassword logo={logo} />} />
            <Route path="/resetpassword" element={<ResetPassword logo={logo} />} />
            <Route path="/activate_account" element={<ActivateAccount logo={logo} />} />
            <Route path="/create-organization" element={<CreateOrganization />} />

            {/* Protected Routes */}
            {user ? (
              <Route path="/account" element={<AppRoutes isLoggedIn={true} onLogout={handleLogout} role={user.role} logo={logo} />}>
                <Route path="home/:USER_ID" element={<Home role={user.role} />} />
                <Route path="users/:USER_ID" element={<Users role={user.role} />} />
                <Route path="questions/:USER_ID" element={<QuestionsSetting role={user.role} />} />
                <Route path="user/:USER_ID/quiz/:ASSESSMENT_ID" element={<QuestionDetails role={user.role} />} />
                <Route path="user/:USER_ID/quiz/:ASSESSMENT_ID/redo" element={<QuestionDetails role={user.role} />} />
                <Route path="user/questions/:USER_ID/quiz/:ASSESSMENT_ID/view" element={<ViewQuestion role={user.role} />} />
                <Route path="user/questions/:USER_ID/quiz/:quizId/edit" element={<EditQuestions />} />
                <Route path="user/:USER_ID/quiz/:ASSESSMENT_ID/my-results" element={<StudentResults />} />
                <Route path="questions/:USER_ID/quiz/:QUIZ_ID/submissions" element={<Submissions role={user.role} />} />
                <Route path="organization/:ORGANIZATION_ID" element={<Organization role={user.role} />} />
                <Route path="organizations" element={<Organization role={user.role} />} />
                <Route path="subscription" element={<Subscription role={user.role} />} />
                <Route path="questiontype/:USER_ID" element={<QuestionTypePage role={user.role} />} />
                <Route path="questiontype/questionexamples" element={<QuestionExamplesPage role={user.role} />} />
                <Route path="aiassistant/:USER_ID" element={<AiAssistant role={user.role} />} />
                <Route path="certifications/:USER_ID" element={<Certifications currentRole={user.role} logo={logo} />} />
                <Route path="notifications/:USER_ID" element={<Notification role={user.role} />} />
                <Route path="questions/pending-marking/:ASSESSMENT_ID/:STUDENT_ID" element={<PendingMarking role={user.role} />} />
                <Route path="profile/:USER_ID" element={<Profile role={user.role} />} />
                <Route path="payments/payment_history" element={<Payments role={user.role} />} />
                <Route path="logout" element={<Logout onLogout={handleLogout} />} />
              </Route>
            ) : (
              <Route path="/account/*" element={<Navigate to="/login" replace />} />
            )}

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        {/* ToastContainer with custom settings */}
        {/* <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={true}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        /> */}
      </SubscriptionProvider>
    </ProjectProvider>
  );
};

export default App;
