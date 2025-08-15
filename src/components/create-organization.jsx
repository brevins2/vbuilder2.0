import React, { useState, useCallback } from 'react';
import { Alert, Button, CircularProgress, Snackbar } from '@mui/material';
import { useAuth } from '../utils/AuthContext';
import axiosInstance from '../utils/axiosInstance';

const OrganizationForm = ({ onSuccess }) => {
    const [formData, setFormData] = useState({
        title: '',
        phoneNumber: '',
        email: '',
        referral: '',
        type: '',
        address1: '',
        postalCode: '',
    });
    const [message, setMessage] = useState('');
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [locationSuggestions, setLocationSuggestions] = useState([]);
    const { user } = useAuth();
    const apiKey = '887b7219d52a47baadf3fec9f4ba003e';

    const showMessage = useCallback((msg) => {
        setMessage(msg);
        setOpen(true);
    }, []);

    const handleClose = (event, reason) => {
        if (reason !== 'clickaway') setOpen(false);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const fetchLocation = async (query) => {
        setFormData(prev => ({ ...prev, address1: query }));
        const res = await fetch(`https://api.geoapify.com/v1/geocode/autocomplete?text=${query}&apiKey=${apiKey}`);
        const data = await res.json();
        setLocationSuggestions(data.features || []);
    };

    const handleLocationSelect = (loc) => {
        setFormData(prev => ({ ...prev, address1: loc.properties.formatted }));
        setLocationSuggestions([]);
    };

    const validateInputs = () => {
        const phoneRegex = /^[\+0-9]{1,14}$/;
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        if (!formData.title) return 'Error: Title is required.';
        if (!user) return 'Error: User not found, please register first.';
        if (!phoneRegex.test(formData.phoneNumber)) return 'Error: Invalid phone number format.';
        if (!emailRegex.test(formData.email)) return 'Error: Invalid email address.';
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const validationError = validateInputs();
        if (validationError) {
            showMessage(validationError);
            setLoading(false);
            return;
        }

        const data = new FormData();
        Object.entries(formData).forEach(([key, value]) => data.append(key, value));
        data.append('user_id', user.user);

        try {
            await axiosInstance.post('organizations/register-organization', data);
            showMessage('Success: Organization registered successfully!');
            setTimeout(() => {
                setLoading(false);
                onSuccess();
            }, 2000);
        } catch (error) {
            console.error(error);
            showMessage('Error: ' + (error.response?.data?.message || 'Failed to register organization.'));
            setLoading(false);
        }
    };

    return (
        <form className="w-full h-full pt-0 px-2 py-4" onSubmit={handleSubmit}>
            {[
                { name: 'title', placeholder: 'Organization Title', type: 'text' },
                { name: 'phoneNumber', placeholder: 'Phone', type: 'tel', maxLength: 14 },
                { name: 'email', placeholder: 'Email', type: 'email' },
                { name: 'referral', placeholder: 'Referral Code', type: 'text' },
            ].map(({ name, placeholder, ...rest }) => (
                <div className="relative mb-4" key={name}>
                    <input name={name} value={formData[name]} onChange={handleInputChange} className="block w-full px-4 py-2 text-base bg-transparent border border-gray-300 rounded focus:outline-none focus:border-blue-500" placeholder={placeholder} required {...rest} />
                </div>
            ))}

            <div className="relative mb-4">
                <select name="type" value={formData.type} onChange={handleInputChange} className="block w-full px-4 py-2 text-base bg-transparent border border-gray-300 rounded focus:outline-none focus:border-blue-500" required >
                    <option value="">--- select type ---</option>
                    <option value="School">School</option>
                    <option value="Corporate">Corporate</option>
                </select>
            </div>

            <div className="relative mb-4">
                <input name="address1" value={formData.address1} onChange={(e) => fetchLocation(e.target.value)} className="block w-full px-4 py-2 text-base bg-transparent border border-gray-300 rounded focus:outline-none focus:border-blue-500" placeholder="Location" required />
                <ul>
                    {locationSuggestions.map((loc, index) => (
                        <li key={index} className="p-2 bg-gray-200 cursor-pointer" onClick={() => handleLocationSelect(loc)}>
                            {loc.properties.formatted}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="relative mb-4">
                <input name="postalCode" value={formData.postalCode} onChange={handleInputChange} className="block w-full px-4 py-2 text-base bg-transparent border border-gray-300 rounded focus:outline-none focus:border-blue-500" placeholder="Postal Code" required />
            </div>

            <div className="flex items-center w-full justify-left">
                <Button type="submit" variant="contained" color="primary" disabled={loading} fullWidth className="w-full mt-2 py-2 font-bold text-white rounded bg-button hover:bg-amber-600">
                    {loading ? <CircularProgress size={24} /> : 'Create organization'}
                </Button>
            </div>

            <Snackbar open={open} autoHideDuration={3000} onClose={handleClose}>
                <Alert onClose={handleClose} severity={message.startsWith('Error:') ? 'error' : 'success'}>
                    {message}
                </Alert>
            </Snackbar>
        </form>
    );
};

export default OrganizationForm;
