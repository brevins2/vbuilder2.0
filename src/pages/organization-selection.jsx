import React, { useEffect, useState, useCallback } from 'react';
import { Button, CircularProgress, Dialog, DialogContent, DialogTitle, Typography } from '@mui/material';
import { Close } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';

import OrganizationForm from '../components/create-organization';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../utils/AuthContext';

const OrganizationSelection = ({ role }) => {
    const { user, setUser } = useAuth();
    const navigate = useNavigate();

    const [openModal, setOpenModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [organizations, setOrganizations] = useState([]);

    const getAdminLoggedInUser = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await axiosInstance.get(
                `organizations/user-organization/${user.user}/${role}`
            );
            setOrganizations(data.data || []);
        } catch (err) {
            console.error('Failed to fetch organizations:', err.response.data || err);
        } finally {
            setLoading(false);
        }
    }, [user.user_id, role]);

    useEffect(() => {
        if (user?.user) getAdminLoggedInUser();
    }, [user?.user, getAdminLoggedInUser]);

    const handleSelectOrganization = (organization) => {
        const updatedUserDetails = {
            ...user,
            role: 'Administrator',
            organizationId: organization.organization_id,
            organizationType: organization.type,
        };

        Cookies.set('user_data', JSON.stringify(updatedUserDetails), { expires: 7 });
        setUser(updatedUserDetails);

        navigate(`/account/home/${user.user}`, { replace: true });
    };

    const handleOpenModal = () => setOpenModal(true);
    const handleCloseModal = () => {
        setOpenModal(false);
        getAdminLoggedInUser();
    };

    if (loading) {
        return (
            <div className="h-screen w-full flex justify-center items-center">
                <CircularProgress size={24} className="text-orange-700" />
            </div>
        );
    }

    return (
        <div className="bg-gray-100 text-gray-800 flex flex-col min-h-96 w-full overflow-auto">
            <div className="flex justify-between items-center p-4 border-b border-gray-300 mx-4 mb-6 sticky top-0 bg-gray-100 z-10">
                <Button variant="contained" color="primary" onClick={handleOpenModal} className="text-white bg-blue-600">
                    Create Organization
                </Button>
            </div>

            <div className="w-full px-6 py-4">
                <div className="bg-white rounded-lg p-6 shadow-sm">
                    <Typography variant="h5" gutterBottom>
                        Select an Organization
                    </Typography>
                    <ul className="mt-4 space-y-4">
                        {organizations.length > 0 ? (
                            organizations.map((org) => (
                                <li key={org.organization_id} className="p-4 bg-gray-50 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-100 transition" onClick={() => handleSelectOrganization(org)}>
                                    {org.title}
                                </li>
                            ))
                        ) : (
                            <li className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                                No organizations found.
                            </li>
                        )}
                    </ul>
                </div>
            </div>

            <Dialog open={openModal} onClose={handleCloseModal} maxWidth="sm" fullWidth>
                <DialogTitle className="flex justify-between items-center">
                    <Typography variant="h6">Create a New Organization</Typography>
                    <Button onClick={handleCloseModal}>
                        <Close color="error" />
                    </Button>
                </DialogTitle>
                <DialogContent>
                    <OrganizationForm onSuccess={handleCloseModal} />
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default OrganizationSelection;
