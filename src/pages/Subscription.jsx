import React from 'react';
import PropTypes from 'prop-types';
// import PageTitle from '../components/PageTitle';
import Footer from '../components/Footer';
// import SubscriptionCardContainer from '../components/SubscriptionCardContainer'; // Use the new VBuilder component
import VbuilderSubscriptionContainer from '../components/subscription/VbuilderSubscriptionContainer'; // Correct path assuming location
import { useAuth } from '../utils/AuthContext'; // Assuming AuthContext provides user/org info

const Subscription = ({ role }) => {
  // Get organization ID from context or props if available
  const { user } = useAuth(); // Example: Adjust based on your AuthContext structure
  const organizationId = user?.organizationId; // Example: Get Org ID

  // TODO: Fetch the *current* VBuilder package name for this organization
  // This might involve a separate API call or getting it from user/organization data
  const currentVbuilderPackage = ""; // Placeholder

  const handleClose = () => {
    // Implement close logic if needed (e.g., navigate back)
    console.log("Close subscription modal/page");
  };

  return (
    <div className="flex flex-col w-full min-h-[84vh]">
      {/* Main content area */}
      <div className="flex-grow w-full h-full text-black">
        <div className="bg-slate-200 pb-4">
          {/* Render based on role and ensure organizationId is available */}
          {(role === 'Administrator' || role === 'Teacher' || role === 'Super Administrator') && organizationId ? (
             <VbuilderSubscriptionContainer 
                ORGANIZATION_ID={organizationId}
                onClose={handleClose} // Pass a close handler
                current_package={currentVbuilderPackage} // Pass the current VBuilder package name
             /> 
          ) : (
             <span className='text-red-700 font-bold text-lg text-center p-8'>
                 {organizationId ? 'Unauthorized to manage subscriptions.' : 'Organization ID not found.'}
             </span>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="w-full my-4">
        <Footer />
      </div>
    </div>
  );
};

Subscription.propTypes = {
  role: PropTypes.string.isRequired,
};

export default Subscription;
