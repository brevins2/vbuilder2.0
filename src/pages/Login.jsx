import React, { useEffect, useRef, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { TextField, Typography, IconButton, InputAdornment, CircularProgress } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { Visibility, VisibilityOff, Email, Lock, Person } from '@mui/icons-material';
import Cookies from 'js-cookie';

import childlearn from '../assets/childlearn.jpg';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../utils/AuthContext';

const Login = ({ logo }) => {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loader, setLoader] = useState(true);
  const accountRef = useRef(null);
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const cookieOptions = isLocalhost
    ? { expires: 7 }
    : { expires: 7, secure: true, domain: ".vlearned.com", sameSite: "None", path: "/" };

  const handleTogglePassword = () => setShowPassword(prev => !prev);

  const checkUserOrganization = async (userId, data) => {
    const isStudent = data.role === "Student";
    const isTeacher = data.role === "Teacher";

    try {
      const response = await axiosInstance.get(`organizations/user-organization/${userId}/${data.role}`);
      const org = response.data.data?.[0];

      if (!org) throw new Error("Organization not found");

      let role_id = null;

      if (isTeacher) {
        const { data: instructor } = await axiosInstance.get(`instructors/user/${userId}`);
        role_id = instructor.data.instructor_id;
      } else if (isStudent) {
        const { data: student } = await axiosInstance.get(`students/user/${userId}`);
        role_id = student.data.student_id;
      }

      if (!role_id) {
        toast.error(`Your ${data.role.toLowerCase()} profile was not found.`);
        setTimeout(() => navigate("/login"), 3000);
        return;
      }

      const user_data = {
        ...data,
        role_id,
        organizationId: org.organization_id,
        organizationType: org.type,
      };

      setUser(user_data);
      Cookies.set("user_data", JSON.stringify(user_data), cookieOptions);

      toast.success(`Welcome to ${org.title || "VLearned"}!`);
      setTimeout(() => navigate(`/account/home/${userId}`), 2000);

    } catch (err) {
      console.error(err);
      toast.error("Unable to fetch organization details. Please contact your administrator.");
      setTimeout(() => navigate("/login"), 3000);
    }
  };

  const handleLogin = async () => {
    if (!loginEmail || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await axiosInstance.post("/auth/login", {
        identifier: loginEmail,
        password
      });

      const {
        access_token, refreshToken, date_registered, name, id,
        email, last_login, phone, role, status
      } = user;

      Cookies.set("access_token", access_token, cookieOptions);
      Cookies.set("refresh_token", refreshToken, cookieOptions);

      const userDetails = { user: id, name, email, last_login, phone, role, status, date_registered };

      toast.success("Login successful!");

      if (role === "Super Administrator" || role === "superAdmin") {
        setUser(userDetails);
        Cookies.set("user_data", JSON.stringify(userDetails), cookieOptions);
        toast.success(`Welcome back ${name}.`);
        setTimeout(() => navigate("/home/superAdmin"), 2000);
      } else if (role === "Administrator" || role === "user") {
        const adminUser = { ...userDetails, role: "Administrator" };
        setUser(adminUser);
        Cookies.set("user_data", JSON.stringify(adminUser), cookieOptions);
        toast.info(`${name}, Go ahead and select from your organizations or create one if you have none.`);
        setTimeout(() => navigate(`/account/organization/${userDetails.user_id}`), 1000);
      } else {
        checkUserOrganization(id, userDetails);
      }
    } catch (error) {
      const errMsg = error?.response?.data?.message || error?.response?.data?.error || "Login failed";
      if (errMsg.includes("Account not activated")) {
        toast.error(errMsg);
        Cookies.set("ontime_token", loginEmail, cookieOptions);
        setTimeout(() => navigate("/activate_account"), 2000);
      } else {
        console.error(errMsg);
        toast.error(errMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const { data: { user } } = await axiosInstance.get("/auth/check-login");

        const { name, id, email, last_login, phone, role, status, date_registered } = user;
        const userDetails = { name, user: id, email, last_login, phone, role, status, date_registered };

        if (role === "Super Administrator") {
          setUser(userDetails);
          Cookies.set("user_data", JSON.stringify(userDetails), cookieOptions);
          navigate("/home/superAdmin");
        } else if (role === "Administrator" || role === "user") {
          const adminUser = { ...userDetails, role: "Administrator" };
          setUser(adminUser);
          Cookies.set("user_data", JSON.stringify(adminUser), cookieOptions);
          toast.info(`${name}, Go ahead and select from your organizations or create one if you have none.`);
          setTimeout(() => navigate(`/account/organization/${userDetails.user}`), 1000);
        } else {
          checkUserOrganization(id, userDetails);
        }
      } catch (error) {
        setLoader(false);
      }
    };

    accountRef.current = checkLogin;
    checkLogin();
  }, []);

  if (loader) {
    return (
      <div className="flex h-screen justify-center w-full items-center">
        <CircularProgress size={50} />
      </div>
    );
  }

  return (
    <div className="flex h-screen justify-center items-center bg-background">
      <div className="rounded-lg shadow-lg w-full block lg:flex lg:h-[500px] lg:w-[60%] overflow-hidden">
        {/* Left Image Section */}
        <div className="w-1/2 hidden lg:block" style={{ backgroundImage: `url(${childlearn})`, backgroundSize: 'cover', backgroundPosition: 'top' }} />

        {/* Right Form Section */}
        <div className="flex flex-col bg-white justify-center rounded w-[90%] items-center lg:px-20 lg:w-1/2 mx-auto px-12 py-14">
          <img src={logo} className="w-36 mb-3 object-contain" alt="Logo" />
          <Typography variant="h5" className="font-semibold mb-6">Sign In</Typography>

          <TextField type="text" variant="standard" label="Email Address/Phone number" fullWidth className="mb-4" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Person color="action" />
              </InputAdornment>
            ),
          }} style={{ marginBottom: 15, marginTop: 10 }} />

          <TextField type={showPassword ? 'text' : 'password'} variant="standard" label="Password" fullWidth style={{ marginBottom: 15, marginTop: 10 }} value={password} onChange={(e) => setPassword(e.target.value)} InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Lock color="action" />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={handleTogglePassword} edge="end">
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          />

          <div className="text-right w-full mb-4">
            <Link to="/forgotpassword" className="text-blue-500 hover:underline">
              Forgot password?
            </Link>
          </div>

          <button className={`py-3 px-6 bg-[#fb841e] text-white rounded-full w-full hover:bg-[#e57300] transition duration-300 uppercase font-bold cursor-pointer ${loading ? 'opacity-50 cursor-not-allowed' : ''}`} onClick={handleLogin} disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>

          <p className='mt-5'>
            Don't have an account?{' '}
            <Link to="/sign-up" className="text-blue-500 hover:underline">
              Sign up
            </Link>
          </p>

          <ToastContainer />
        </div>
      </div>
    </div>
  );
};

export default Login;
