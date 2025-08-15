import { TextField, Button, CircularProgress, Snackbar, Alert } from '@mui/material';
import { Link } from 'react-router-dom';
import Cookies from 'js-cookie'

import { useState } from 'react';
import axiosInstance from '../utils/axiosInstance';

const Verifyactivation = ({ logo }) => {
  const [email, setEmail] = useState('');
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleClick = () => {
    setOpen(true);
  };
  const handleError = () => {
    setError(true);
  }

  const handleClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }

    setOpen(false);
    setError(false);
  };

  const handleEmailForToken = (e) => {
    e.preventDefault();
    setLoading(true);

    axiosInstance.post('auth/get-token', { email: email }).then(function (response) {
      const user_id = response.data.data.user_id;
      // localStorage.setItem('activation_user_id', user_id);
      Cookies.set('activation_user_id', user_id, { domain: '.vlearned.com' });
      setLoading(false);
      handleClick();
    }).catch(function (error) {
      handleError();
      setLoading(false);
      
      if (error.response.data.error === "User not found") {
        const errorMessage = document.getElementById('errorMessage');

        if(errorMessage) {
          errorMessage.innerText = "User not found";
        }
      }
    });
  }

  return (
    <div className="flex items-center justify-center w-full h-screen px-4 py-20 bg-background">
      <div className="flex items-center justify-center w-full h-full gap-0 mx-auto md:w-4/5">
        {/* Image container */}
        <div className="relative hidden w-1/2 h-full overflow-hidden rounded-l-lg lg:block">
          <img src="https://images.rawpixel.com/image_800/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIzLTA4L3Jhd3BpeGVsX29mZmljZV8yNl8zZF9pbGx1c3RyYXRpb25fb2ZfYV9ib3lfc2l0dGluZ19vbl90aGVfZmxvb18zMjc1NTFkMC1mMzRiLTQ3NzItYjg4YS1hOGM5Yzg2ODFiMzFfMS5qcGc.jpg"
            alt="Learner"
            className="object-cover object-center w-full h-full rounded-l-lg"
          />
        </div>

        <Snackbar open={open} autoHideDuration={3000} onClose={handleClose}>
          <Alert onClose={handleClose} severity="success">
            Login successful!
          </Alert>
        </Snackbar>
        <Snackbar open={error} autoHideDuration={3000} onClose={handleClose}>
          <Alert onClose={handleClose} severity="error" id='errorMessage' color='red'>
            This is an error message!
          </Alert>
        </Snackbar>

        <form className="p-4 w-[99%] mx-auto md:w-3/5 lg:w-1/2 bg-white h-full rounded-lg lg:rounded-r-lg lg:rounded-l-none shadow-lg flex flex-col justify-center px-10">
          <Link to='/'><center><img src={logo} alt="logo" width={'60%'} /></center></Link>

          <p className='my-4'>Enter email to get token.</p>

          <TextField type='email' id="outlined-basic" label="Email" required variant="outlined" className='w-100' onChange={(e) => setEmail(e.target.value)} />

          <div className='my-4 w-full'>
            {loading ? (
              <Button variant="contained" color="primary" className='w-full' disabled>
                <CircularProgress size={24} />
              </Button>
            ) : (
              <button onClick={handleEmailForToken} className='w-full px-10 py-2 text-lg font-bold text-white rounded-lg bg-[#f58320]'>Get token</button>
            )}
          </div>

          <p className='option'><Link to='/login' className='link text-danger'>Go back</Link></p>
        </form>
      </div>
    </div>
  )
}

export default Verifyactivation