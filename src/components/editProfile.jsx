import React, { useState } from 'react';
import axiosInstance from '../utils/axiosInstance';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../utils/AuthContext';
import Cookies from 'js-cookie';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import PropTypes from 'prop-types';

const EditUserForm = ({ userData, onClose }) => {
    const { USER_ID } = useParams();
    const { setUser } = useAuth();
    const [formData, setFormData] = useState({
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleEditUser = async (e) => {
        e.preventDefault();
        if (!USER_ID || !formData) {
            toast.error("User data missing for update.");
            return;
        }

        // Special handling for Administrator profiles
        let dataToSend = { ...formData };
        if (userData.role === 'Administrator' || userData.role === 'Super Administrator') {
            dataToSend = {
                name: formData.name,
                email: formData.email,
                phone: formData.phone || ''
            };
        }
        
        try {
            // For Administrators, consider using a different endpoint if needed
            const endpoint = (userData.role === 'Administrator' || userData.role === 'Super Administrator')
                ? `auth/admin-update/${USER_ID}`
                : `auth/update-profile/${USER_ID}`;

            try {
                await axiosInstance.post(endpoint, dataToSend);
            } catch {
                // Fallback to standard endpoint if specific one fails
                await axiosInstance.post(`auth/update-profile/${USER_ID}`, dataToSend);
            }

            // If we get here, the update was successful
            const current_data = Cookies.get('user_data') ? JSON.parse(Cookies.get('user_data')) : null;
            const updatedProfileFromServer = {
                ...current_data,
                name: formData.name,
                email: formData.email,
                phone: formData.phone
            }
            toast.success(`${formData.name || 'Profile'} updated successfully.`);

            setUser(updatedProfileFromServer);
            Cookies.set('user_data', JSON.stringify(updatedProfileFromServer));
            setTimeout(() => { onClose(); }, 2000);
        } catch (error) {
            console.log(error)
            toast.error(error.response?.data?.error || "Failed to update user profile.");
        }
    }

    return (
        <form className="space-y-6 p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" name="name" value={formData.name} onChange={handleChange} />
                </div>
                
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} />
                </div>
                
                <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} />
                </div>
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t">
                <Button type="button" onClick={onClose} variant="outline">
                    Cancel
                </Button>
                <Button onClick={handleEditUser} type="submit">
                    Save Changes
                </Button>
            </div>
        </form>
    );
};

EditUserForm.propTypes = {
    userData: PropTypes.shape({
        name: PropTypes.string,
        email: PropTypes.string,
        phone: PropTypes.string,
        role: PropTypes.string
    }).isRequired,
    onClose: PropTypes.func.isRequired
};

export default EditUserForm;
