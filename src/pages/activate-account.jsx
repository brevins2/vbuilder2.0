import React, { useState } from 'react';
import Cookies from 'js-cookie';
import axiosInstance from '../utils/axiosInstance';
import { TextField, Typography, CircularProgress } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import childlearn from '../assets/childlearn.jpg';
import { toast, ToastContainer } from 'react-toastify';

const ActivateAccount = ({ logo }) => {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showTokenButton, setShowTokenButton] = useState(false);
  const navigate = useNavigate();

  // Retrieve user token from cookies
  const user_token = Cookies.get('ontime_token');

  const handleActivate = async () => {
    if (token.length < 3) {
      toast.error('Token must be 6 digits');
      return;
    }

    if (!user_token) {
      toast.error('Unknown identity. Please try registering.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axiosInstance.post('auth/activate-account', {
        token,
        user_token,
      });

      toast.success(response.data.message);
      Cookies.remove('ontime_token');
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      console.log(err.response)
      if (err.response?.data?.error === "Validation error") {
        toast.error('Token is invalid or expired');
        setToken('')
        setShowTokenButton(true);
      } else {
        toast.error(err.response?.data?.error || 'Something went wrong');
      }
    } finally {
      setLoading(false);
    }
  };

  const regenerateToken = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await axiosInstance.post('auth/get-token', { email: user_token });

      toast.success('Token regenerated successfully, check your email.');
      setToken(response.data.token);
      setShowTokenButton(false);
    } catch (err) {
      console.log(err.response)
      toast.error(err.response?.data?.error || 'Something went wrong');
    }
  }

  return (
    <div className="h-screen flex justify-center items-center bg-background">
      <div className="block w-full lg:flex lg:w-[50%] lg:h-[450px] shadow-lg rounded-lg overflow-hidden">
        {/* Left Image Section */}
        <div className="hidden lg:block w-1/2" style={{ backgroundImage: `url(${childlearn})`, backgroundSize: 'cover', backgroundPosition: 'top' }}></div>

        {/* Right Form Section */}
        <div className="w-[90%] mx-auto lg:mx-0 lg:w-1/2 bg-white flex flex-col justify-center items-center px-12 lg:px-20 py-14 lg:py-0 rounded">
          <img src={logo} className="w-36 mb-3 object-contain" />
          <Typography className="mb-6 font-bold uppercase text-center text-md">
            Activate Account
          </Typography>

          <TextField
            type="text"
            variant="standard"
            label="Enter 6-digit Token"
            fullWidth
            value={token}
            onChange={(e) => setToken(e.target.value.replace(/\D/, '').slice(0, 6))}
            placeholder="* * * * * *"
            inputProps={{ maxLength: 6, style: { letterSpacing: 10, textAlign: 'center', fontSize: 18 } }}
          />

          {error && <p className="text-red-500 mb-3">{error}</p>}

          {showTokenButton && (
            <button className="mt-4 py-3 px-6 text-[#fb841e] w-full underline text-center capitalize font-bold cursor-pointer" onClick={regenerateToken}>
              Regenerate Token
            </button>
          )}

          <button className="mt-4 py-3 px-6 bg-[#fb841e] text-white rounded-full w-full hover:bg-[#e57300] transition duration-300 uppercase font-bold cursor-pointer" onClick={handleActivate} disabled={loading}>
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Activate'}
          </button>

          <p className='mt-5'>Go back? <Link to="/login" className="text-blue-500 hover:underline"> Login</Link></p>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
};

export default ActivateAccount;
