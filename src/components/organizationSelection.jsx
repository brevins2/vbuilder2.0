import React, { useEffect, useState, useCallback } from 'react';
import { CircularProgress, IconButton, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { Close, CheckCircle } from '@mui/icons-material';

import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../utils/AuthContext';

const SelectOrganizationOnly = ({ role, handleClose, ORGANIZATION_ID }) => {
    const { user, setUser } = useAuth();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [organizations, setOrganizations] = useState([]);

    const getUserOrganizations = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await axiosInstance.get(
                `organizations/user-organization/${user.user}/${role}`
            );
            setOrganizations(data.data || []);
        } catch (err) {
            console.error('Failed to fetch organizations:', err.response?.data || err);
        } finally {
            setLoading(false);
        }
    }, [user.user, role]);

    useEffect(() => {
        if (user?.user) getUserOrganizations();
    }, [user?.user, getUserOrganizations]);

    const handleSelectOrganization = (organization) => {
        if (organization.organization_id === ORGANIZATION_ID) return;

        const updatedUser = {
            ...user,
            role: 'Administrator',
            organizationId: organization.organization_id,
            organizationType: organization.type,
        };

        Cookies.set('user_data', JSON.stringify(updatedUser), { expires: 7 });
        setUser(updatedUser);
        navigate(`/account/home/${user.user}`, { replace: true });
    };

    if (loading) {
        return (
            <div className="h-screen w-full flex justify-center items-center">
                <CircularProgress size={24} className="text-orange-700" />
            </div>
        );
    }

    return (
        <div className="text-gray-800 flex flex-col min-h-96 w-full overflow-auto p-6">
            <div className="bg-white rounded-lg p-6 shadow-sm">
                <div className="flex justify-between items-center">
                    <Typography variant="h6" gutterBottom>
                        Select an Organization
                    </Typography>
                    <IconButton onClick={handleClose} color="error">
                        <Close fontSize="medium" />
                    </IconButton>
                </div>
                <ul className="mt-4 space-y-4">
                    {organizations.length > 0 ? (
                        organizations.map((org) => {
                            const isActive = org.organization_id === ORGANIZATION_ID;
                            return (
                                <li
                                    key={org.organization_id}
                                    className={`p-4 border rounded-lg transition flex justify-between items-center ${isActive
                                            ? 'bg-green-50 border-green-500 cursor-default'
                                            : 'bg-gray-50 border-gray-200 hover:bg-gray-100 cursor-pointer'
                                        }`}
                                    onClick={() => !isActive && handleSelectOrganization(org)}
                                >
                                    <span>{org.title}</span>
                                    {isActive && (
                                        <span className="text-green-600 text-sm flex items-center gap-1">
                                            <CheckCircle fontSize="small" />
                                            Active
                                        </span>
                                    )}
                                </li>
                            );
                        })
                    ) : (
                        <li className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                            No organizations found.
                        </li>
                    )}
                </ul>
            </div>
        </div>
    );
};

export default SelectOrganizationOnly;
