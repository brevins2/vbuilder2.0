import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './routes.jsx';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './utils/AuthContext.jsx';
import PaymentProvider from './utils/PaymentContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <PaymentProvider>
          <App />
        </PaymentProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
