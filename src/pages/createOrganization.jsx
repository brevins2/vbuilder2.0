// CreateOrganization.js
import React from 'react';
import vlogo from '../assets/vbuilderlogo.png';
import { useNavigate } from 'react-router-dom';
import OrganizationForm from '../components/create-organization';

const CreateOrganization = () => {
    const navigate = useNavigate();
    const api_link = import.meta.env.VITE_REACT_APP_API_LINK_VLEARNED;

    const handleSuccess = () => {
        navigate('/login');
    };

    return (
        <div className="flex items-center justify-center w-full h-full p-8 bg-background">
            <div className="flex items-center justify-center w-full gap-0 mx-auto h-[94vh] md:w-4/5">
                <div className="w-full lg:flex lg:flex-row">
                    {/* Image Container */}
                    <div className="hidden w-full h-full lg:flex lg:w-1/2 lg:h-auto">
                        <img
                            src="https://images.rawpixel.com/image_800/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIzLTA4L3Jhd3BpeGVsX29mZmljZV8yNl8zZF9pbGx1c3RyYXRpb25fb2ZfYV9ib3lfc2l0dGluZ19vbl90aGVfZmxvb18zMjc1NTFkMC1mMzRiLTQ3NzItYjg4YS1hOGM5Yzg2ODFiMzFfMS5qcGc.jpg"
                            alt="Learner"
                            className="object-cover w-full h-auto rounded-l-lg lg:h-auto"
                        />
                    </div>
                    {/* Form Container */}
                    <div className="w-full p-4 bg-white rounded-lg shadow-lg lg:w-1/2 lg:rounded-r-lg lg:rounded-l-none">
                        <div className="flex items-center justify-center w-full h-fit">
                            <img src={vlogo} alt="VBuilder Logo" className="w-1/2 h-auto" />
                        </div>
                        <h2 className="py-6 text-base text-center">
                            Register organization with VBuilder
                        </h2>
                        <OrganizationForm api_link={api_link} onSuccess={handleSuccess} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreateOrganization;
