import childlearn from '../assets/childlearn.jpg';
import { TextField, Typography, InputAdornment } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { Email } from '@mui/icons-material';
import { useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import axiosInstance from '../utils/axiosInstance';
import Cookies from 'js-cookie';

const Forgotpassword = ({ logo }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!email.trim()) {
      toast.error('Please enter your email');
      return;
    }

    setLoading(true);
    try {
      const response = await axiosInstance.post('auth/forgot-password', { email });

      toast.success("Token has been sent to your email, please check it and reset.");
      Cookies.set('identity', response.data.data.user_id)
      setTimeout(() => navigate('/resetpassword'), 2000);
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex justify-center items-center bg-background">
      <div className="block w-full lg:flex lg:w-[60%] lg:h-[500px] shadow-lg rounded-lg overflow-hidden">
        {/* Left Image Section */}
        <div className="hidden lg:block w-1/2" style={{ backgroundImage: `url(${childlearn})`, backgroundSize: 'cover', backgroundPosition: 'top' }}></div>

        {/* Right Form Section */}
        <div className="w-[90%] mx-auto lg:mx-0 lg:w-1/2 bg-white flex flex-col justify-center items-center px-12 lg:px-20 py-14 lg:py-0 rounded">

          <img src={logo} className="w-36 mb-3 object-contain" />
          <Typography variant="h5" className="mb-6 font-semibold">
            Get verification
          </Typography>

          <TextField type="email" variant="standard" label="Email Address" fullWidth className="mb-4" style={{ marginBottom: 20, marginTop: 20 }} value={email} onChange={(e) => setEmail(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Email color="action" />
                </InputAdornment>
              ),
            }}
          />

          <button disabled={loading} className={`py-3 px-6 ${loading ? "bg-[#fb851ec4]" : "bg-[#fb841e] hover:bg-[#e57300]"} text-white rounded-full w-full transition duration-300 uppercase font-bold cursor-pointer`} onClick={handleSubmit}>
            {loading ? "Sending...." : "Send"}
          </button>

          <p className='mt-5'>Go back?<Link to="/login" className="text-blue-500 hover:underline"> Sign in</Link></p>
        </div>
      </div>

      <ToastContainer />
    </div>
  )
}

export default Forgotpassword