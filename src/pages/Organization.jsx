import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Footer from '../components/Footer';
import { useParams } from 'react-router-dom';
import OrganizationDetails from '../components/OrganizationDetails';
import AssessmentTracking from '../components/AssessmentTracking';
import { Card, CircularProgress } from '@mui/material';
import AllUsers from '../components/AllUsers';
import { useAuth } from '../utils/AuthContext';
import axiosInstance from '../utils/axiosInstance';
import OrganizationSelection from './organization-selection';

const Organization = ({ role }) => {
  const { ORGANIZATION_ID } = useParams();
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchOrganization = async () => {
      const endpoint =
        role === 'Super Administrator'
          ? '/users'
          : role === 'Administrator' ? `/organizations/single_organization/${user.organizationId}`
          : `/organizations/single_organization/${ORGANIZATION_ID}`;
      try {
        const { data } = await axiosInstance.get(endpoint);
        setOrganization(data.data);
        console.log(data.data);
      } catch (error) {
        console.log('Fetch organization error:', error?.response.data || error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrganization();
  }, [role, ORGANIZATION_ID, user.user_token]);

  if (loading) {
    return (
      <div className="flex justify-center items-center w-full min-h-[84vh]">
        <CircularProgress size={24} />
      </div>
    );
  }

  if (!organization && role === 'Administrator') {
    return (
      <div className="flex justify-center w-full h-screen">
        <OrganizationSelection role={role} />
      </div>
    );
  }

  const renderContent = () => {
    if (role === 'Student' || role === 'Teacher') return <OrganizationDetails details={organization} />;
    if (role === 'Super Administrator') return <AllUsers role={role} users={organization} />;
    return <AssessmentTracking role={role} USER_ID={user?.user} />;
  };

  return (
    <div className="flex flex-col min-h-[84vh]">
      <main className="flex-grow">
        <div className="mt-4">{renderContent()}</div>
      </main>
      <footer className="w-full my-4">
        <Footer />
      </footer>
    </div>
  );
};

Organization.propTypes = {
  role: PropTypes.string.isRequired,
};

export default Organization;
