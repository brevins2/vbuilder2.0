import React from 'react';
import PropTypes from 'prop-types';
// import PageTitle from '../components/PageTitle';
import Footer from '../components/Footer';
import Notification from '../components/Notification';

const Notifications = ({ role }) => {
  return (
    <div className="flex flex-col w-full min-h-[84vh]">
      {/* Main content area */}
      <div className="flex-grow w-full h-full text-black bg-slate-200">
        {/* <PageTitle text="Notifications" role={role} /> */}
        <div className="w-full h-full bg-slate-200">
          <Notification />
        </div>
      </div>

      {/* Footer */}
      <div className="w-full my-4">
        <Footer />
      </div>
    </div>
  );
};

Notifications.propTypes = {
  role: PropTypes.string.isRequired,
};

export default Notifications;
