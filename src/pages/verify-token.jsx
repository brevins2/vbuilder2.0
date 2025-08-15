import { TextField, Button, CircularProgress, InputAdornment } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie'

import { useState } from 'react';
import axiosInstance from '../utils/axiosInstance';
import { toast, ToastContainer } from 'react-toastify';
import childlearn from '../assets/childlearn.jpg';
import { VpnKey } from '@mui/icons-material';

const VerifyToken = ({ logo }) => {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleVerifyToken = (e) => {
    e.preventDefault();
    setLoading(true);

    // const email = localStorage.getItem('email');
    const email = Cookies.get('ontime_email');

    axiosInstance.post('auth/activate-account', { user_token: email, token: token }).then(function (response) {
      if (response.data.status === 200) {
        setLoading(false);
        handleClick();

        toast.success('Successfully activated your account.');
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        toast.error(`Error: ${response.data.error}`);
        setLoading(false);
      }
    }).catch(function (error) {
      setLoading(false);
      toast.error('Error: ' + error.response.data.error);
    });
  }
  return (
    <div className="flex h-screen justify-center items-center bg-background">
      <div className="rounded-lg shadow-lg w-full block lg:flex lg:h-[500px] lg:w-[60%] overflow-hidden">
        {/* Image container */}
        <div className="w-1/2 hidden lg:block" style={{ backgroundImage: `url(${childlearn})`, backgroundSize: 'cover', backgroundPosition: 'top' }} />

        <form className="flex flex-col bg-white justify-center rounded w-[90%] items-center lg:px-20 lg:w-1/2 mx-auto px-12 py-14">
          <Link to='/'><center><img src={logo} alt="logo" width={'60%'} /></center></Link>

          <h3 className='text-[20px] my-3'>Enter token.</h3>

          <TextField type='text' variant="standard" id="outlined-basic" label="Verification Token" onChange={(e) => setToken(e.target.value)} required className='w-full' InputProps={{
            startAdornment:(
              <InputAdornment position="start">
                <VpnKey color="action" />
              </InputAdornment>
            )
          }} />

          <div className='my-4 w-full'>
            {loading ? (
              <Button variant="contained" color="primary" className='w-full' disabled>
                <CircularProgress size={24} />
              </Button>
            ) : (
              <button className='py-3 px-6 bg-[#fb841e] text-white rounded-full w-full hover:bg-[#e57300] transition duration-300 uppercase font-bold cursor-pointer' onClick={handleVerifyToken}>Verify token</button>
            )}
          </div>

          <p className='option'>Go Back? <Link to='/login' className='text-[#fb841e] font-semibold'>Login</Link></p>
        </form>
      </div>
      <ToastContainer />
    </div>
  )
}

export default VerifyToken