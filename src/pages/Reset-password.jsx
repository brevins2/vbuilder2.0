import React, { useState } from 'react';
import childlearn from '../assets/childlearn.jpg';
import { TextField, IconButton, InputAdornment } from '@mui/material';
import { Link } from 'react-router-dom';
import { Visibility, VisibilityOff, Lock, VpnKey } from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import Cookies from 'js-cookie';

const ResetPassword = ({ logo }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const user_id = Cookies.get('identity');

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async () => {
    if (!newPassword || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await axiosInstance.post('/auth/reset-password', {
        user_id,
        token,
        new_password: newPassword
      });

      toast.success("Password reset successfully, can proceed to login.");
      Cookies.remove('identity');
      setTimeout(() => navigate('/login'), 2000)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex justify-center items-center bg-background">
      <div className="block w-full lg:flex lg:w-[60%] lg:h-[540px] shadow-lg rounded-lg overflow-hidden">
        {/* Left Image Section */}
        <div className="hidden lg:block w-1/2" style={{ backgroundImage: `url(${childlearn})`, backgroundSize: 'cover', backgroundPosition: 'top' }}></div>

        {/* Right Form Section */}
        <div className="w-[90%] mx-auto lg:mx-0 lg:w-1/2 bg-white flex flex-col justify-center items-center px-12 lg:px-20 py-14 lg:py-0 rounded">
          <img src={logo} className="w-36 mb-3 object-contain" />
          <h5 className="mb-2 font-semibold uppercase text-md">
            Reset password
          </h5>

          <TextField name="token" value={token} onChange={(e) => setToken(e.target.value)} variant="standard" label="Reset Token" fullWidth style={{ marginBottom: 8 }} className="mobile-condensed"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <VpnKey color="action" />
                </InputAdornment>
              ),
            }}
          />

          <TextField type={showPassword ? 'text' : 'password'} variant="standard" label="Password" fullWidth className="mb-2" style={{ marginBottom: 15, marginTop: 25 }} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} InputProps={{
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

          <TextField type={showPassword ? 'text' : 'password'} variant="standard" label="Confirm Password" fullWidth style={{ marginBottom: 20 }} className="mb-2" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} InputProps={{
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

          <button className={`py-3 px-6 ${loading ? "bg-[#fb851ec4]" : "bg-[#fb841e] hover:bg-[#e57300]"} text-white rounded-full w-full transition duration-300 uppercase font-bold mt-4 cursor-pointer`} onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving...." : "Save password"}
          </button>

          <p className='mt-5'>Go back?<Link to="/login" className="text-blue-500 hover:underline"> Sign in</Link></p>
        </div>
      </div>

      <ToastContainer />
    </div>
  )
}

export default ResetPassword
