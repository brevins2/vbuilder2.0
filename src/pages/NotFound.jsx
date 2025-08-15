import React from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie'
import { useEffect } from 'react';

const NotFound = () => {
  const navigate = useNavigate();
  const user_details = Cookies.get('user_details');

  const handleBackToHome = () => {
    navigate('/');
  };

  useEffect(() => {
    const user = user_details? JSON.parse(user_details) : null;

    if (!user) {
      setTimeout(() => navigate('/', { replace: true }), 2000);
      // return null;
    }

  }, [])

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100 text-gray-800">
      <h1 className="text-6xl font-bold">404</h1>
      <p className="text-lg my-4">Oops! The page you're looking for doesn't exist.</p>
      <button onClick={handleBackToHome} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
        Back to Home
      </button>
    </div>
  );
};

export default NotFound;
