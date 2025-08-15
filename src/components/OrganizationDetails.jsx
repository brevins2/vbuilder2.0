import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Card, CardContent, Typography, Avatar } from '@mui/material';
import axiosInstance from '@/utils/axiosInstance';
import { useParams } from 'react-router-dom';

const OrganizationDetails = ({ details }) => {
  const { ORGANIZATION_ID } = useParams()
  const {
    title,
    logo_url,
    type,
    email,
    phone_number,
    address1,
    address2,
    postal_code
  } = details || {};

  const [admins, setAdmins] = useState([])
  const getAdmins = async () => {
    try {
      const response = await axiosInstance.get(`/organizations/organization_admins/${ORGANIZATION_ID}`);
      setAdmins(response.data.data);
      console.log(response.data.data);
    } catch (e) {
      console.log(e.response.data.error)
      setAdmins([]);
    }
  }

  useEffect(() => {
    getAdmins();
  }, [])

  return (
    <div className="p-0 mt-4">
      <Card className="bg-white shadow-lg rounded-lg p-4">
        <CardContent>
          <div className="flex items-center mb-4">
            <Avatar alt={title[0]} src={logo_url} sx={{ width: 56, height: 56, marginRight: 2 }} />
            <Typography variant="h5" className="font-bold">{title}</Typography>
          </div>
          <Typography variant="subtitle1" className="mb-2">Type: {type}</Typography>
          <Typography variant="subtitle1" className="mb-2">
            Email: <a href={`mailto:${email}`} className="text-blue-500">{email}</a>
          </Typography>
          <Typography variant="subtitle1" className="mb-2">
            Phone: <a href={`tel:${phone_number}`}>{phone_number}</a>
          </Typography>
          <Typography variant="subtitle1" className="mb-2">
            Address: {address1} {address2 && `, ${address2}`} (Postal Code: {postal_code})
          </Typography>
          <div className="mt-4">
            <Typography variant="h6" className="font-semibold">Admins:</Typography>
            {admins.length > 0 ? (
              admins.map((admin) => (
                <div key={admin?._id} className="flex mb-2 items-center gap-3">
                  <Avatar src={admin?.profile_image} alt={admin?.name} className='w-48 h-48 border' />
                  <div>
                    <Typography variant="body1" className="font-medium">{admin?.name}</Typography>
                    <Typography variant="body2">Email: {admin?.email}</Typography>
                    <Typography variant="body2">Phone: {admin?.phone}</Typography>
                  </div>
                </div>
              ))
            ) : (
              <Typography variant="body2">No admins available.</Typography>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

OrganizationDetails.propTypes = {
  details: PropTypes.shape({
    title: PropTypes.string.isRequired,
    logo_url: PropTypes.string,
    type: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    phone_number: PropTypes.string.isRequired,
    address1: PropTypes.string.isRequired,
    address2: PropTypes.string,
    postal_code: PropTypes.string.isRequired,
    admins: PropTypes.arrayOf(
      PropTypes.shape({
        _id: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
        email: PropTypes.string.isRequired,
        phone: PropTypes.string.isRequired,
      })
    )
  }).isRequired,
};

export default OrganizationDetails;
