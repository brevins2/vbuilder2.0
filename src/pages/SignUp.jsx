import React, { useState } from 'react';
import childlearn from '../assets/childlearn.jpg';
import { TextField, Typography, IconButton, InputAdornment, Grid } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { Visibility, VisibilityOff, Email, Lock, Person } from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axiosInstance from '../utils/axiosInstance';
import Cookies from 'js-cookie';
import PhoneInput from 'react-phone-input-2';

const Register = ({ logo }) => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: '' });
  };

  const handlePhoneChange = (value) => {
    setFormData({ ...formData, phone: value });
    setErrors({ ...errors, phone: '' });
  };

  const validateForm = () => {
    let newErrors = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.phone) newErrors.phone = 'Phone number is required';
    if (!formData.password) newErrors.password = 'Password is required';
    if (!formData.confirmPassword) newErrors.confirmPassword = 'Confirm password is required';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      toast.error("Please fix the errors before submitting");
      return;
    }

    setLoading(true);
    try {
      const response = await axiosInstance.post('/auth/register', formData);
      toast.success(response.data.message);
      Cookies.set('ontime_token', formData.email);
      setTimeout(() => navigate('/activate_account'), 3000);
    } catch (error) {
      toast.error(error.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen justify-center items-center bg-background">
      <div className="rounded-lg shadow-lg w-full block lg:flex lg:h-[540px] lg:w-[60%] overflow-hidden">
        <div className="w-1/2 hidden lg:block" style={{ backgroundImage: `url(${childlearn})`, backgroundSize: 'cover', backgroundPosition: 'top' }}></div>
        <div className="flex flex-col bg-white justify-center rounded w-[90%] items-center lg:mx-0 lg:px-20 lg:py-0 lg:w-1/2 mx-auto px-12 py-14">
          <img src={logo} className="w-36 mb-3 object-contain" alt="Logo" />
          <Typography variant="h5" className="font-bold mb-6 uppercase">Sign Up</Typography>

          <TextField name="name" value={formData.name} onChange={handleChange} label="Name" fullWidth variant="standard" error={!!errors.name} helperText={errors.name} style={{ marginBottom: 15 }}
            InputProps={{ startAdornment: (<InputAdornment position="start"><Person color="action" /></InputAdornment>) }}
          />

          <TextField name="email" value={formData.email} onChange={handleChange} label="Email Address" fullWidth variant="standard" error={!!errors.email} helperText={errors.email} style={{ marginBottom: 15 }}
            InputProps={{ startAdornment: (<InputAdornment position="start"><Email color="action" /></InputAdornment>) }}
          />

          <Grid xs={12}>
            <PhoneInput country="ug" value={formData.phone} onChange={handlePhoneChange} inputStyle={{ width: "100%", marginBottom: 15, borderWidth: 1, borderColor: errors.phone ? 'red' : '' }} />
            {errors.phone && <Typography color="error" variant="caption">{errors.phone}</Typography>}
            <span className='mt-3'></span>
          </Grid>

          <TextField name="password" value={formData.password} onChange={handleChange} type={showPassword ? 'text' : 'password'} label="Password" fullWidth variant="standard" error={!!errors.password} helperText={errors.password} style={{ marginBottom: 15 }}
            InputProps={{
              startAdornment: (<InputAdornment position="start"><Lock color="action" /></InputAdornment>),
              endAdornment: (<InputAdornment position="end"><IconButton onClick={handleTogglePassword}>{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>)
            }}
          />

          <TextField name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} type={showPassword ? 'text' : 'password'} label="Confirm Password" fullWidth variant="standard" error={!!errors.confirmPassword} helperText={errors.confirmPassword} style={{ marginBottom: 15 }}
            InputProps={{
              startAdornment: (<InputAdornment position="start"><Lock color="action" /></InputAdornment>),
              endAdornment: (<InputAdornment position="end"><IconButton onClick={handleTogglePassword}>{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>)
            }}
          />

          <button className={`py-3 px-6 bg-[#fb841e] text-white rounded-full w-full hover:bg-[#e57300] transition duration-300 uppercase font-bold cursor-pointer ${loading ? 'opacity-50 cursor-not-allowed' : ''}`} onClick={handleRegister} disabled={loading}>
            {loading ? 'Signing Up...' : 'Sign Up'}
          </button>

          <p className='mt-5'>I have an account already? <Link to="/login" className="text-blue-500 hover:underline"> Login</Link></p>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default Register;
