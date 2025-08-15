import { useState, useEffect } from 'react';
import CertificateCards from '../components/Certificates/CertificateCards';
import { useAuth } from '../utils/AuthContext';
import PropTypes from 'prop-types';
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Loader2, Award, BookOpen, BadgeCheck, ShieldCheck, GraduationCap } from 'lucide-react';
import { Button } from '@mui/material';
import CustomModal from '@/components/modal/CustomModal';
import ManualCertificationForm from '@/components/Certificates/manualawarding';

const Certifications = ({ currentRole }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openManualCertification, setOpenManualCertification] = useState(false)

  const handleClose = () => {
    setOpenManualCertification(false)
  }

  // Check if user is an admin or superadmin
  const isAdmin = currentRole === 'Administrator' || currentRole === 'Super Administrator';

  useEffect(() => {
    // Check if user data is available
    if (user) {
      setLoading(false);
    } else {
      setError("Unable to load user data");
      setLoading(false);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading your certificates...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="my-6 max-w-3xl mx-auto">
        <AlertTitle className="text-base font-medium">Authentication Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="lg:p-6 animate-in fade-in-50 duration-300 lg:max-w-7xl lg:mx-auto">
      <div className="mb-8 relative">
        {/* Decorative Header Background with improved gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-50 via-purple-50 to-indigo-50 rounded-xl h-full w-full -z-10"></div>

        <div className="relative z-10 lg:p-8 rounded-xl">
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-4 rounded-xl shadow-md flex-shrink-0">
              {isAdmin ? (
                <ShieldCheck className="lg:h-10 lg:w-10 text-white" />
              ) : (
                <GraduationCap className="lg:h-10 lg:w-10 text-white" />
              )}
            </div>

            <div className="flex-1">
              <h1 className="text-xl lg:text-3xl font-bold text-gray-900 mb-3 bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-purple-700">
                {isAdmin ? "Certificate Management" : "Certificates & Achievements"}
              </h1>
              <p className="text-gray-600 max-w-3xl lg:text-lg">
                {isAdmin
                  ? 'Manage and generate certificates for students in your organization. Only administrators have permission to create certificates that validate course completion and assessments.'
                  : 'Track your educational journey with professional certificates that validate your skills and knowledge. Each certificate serves as proof of your achievements and can be shared with potential employers.'}
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 bg-white/90 backdrop-blur-sm px-5 py-3 rounded-lg border border-indigo-100 shadow-sm">
              <div className="p-2 rounded-full bg-amber-100">
                <BadgeCheck className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Official Recognition</p>
                <p className="text-xs text-gray-500">Verified by the institution</p>
              </div>
            </div>

            {isAdmin ? (
              <div className="flex items-center gap-3 bg-white/90 backdrop-blur-sm px-5 py-3 rounded-lg border border-indigo-100 shadow-sm">
                <div className="p-2 rounded-full bg-green-100">
                  <ShieldCheck className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Admin Control</p>
                  <p className="text-xs text-gray-500">Only admins can generate certificates</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 bg-white/90 backdrop-blur-sm px-5 py-3 rounded-lg border border-indigo-100 shadow-sm">
                <div className="p-2 rounded-full bg-indigo-100">
                  <BookOpen className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Skills Showcase</p>
                  <p className="text-xs text-gray-500">Demonstrate your expertise</p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 bg-white/90 backdrop-blur-sm px-5 py-3 rounded-lg border border-indigo-100 shadow-sm">
              <div className="p-2 rounded-full bg-purple-100">
                <Award className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Shareable</p>
                <p className="text-xs text-gray-500">Download and share your achievements</p>
              </div>
            </div>
          </div>
          {currentRole === 'Administrator' && <div className="flex justify-end mt-3">
            <Button variant='outlined' onClick={() => setOpenManualCertification(true)}>Give a certificate</Button>
          </div>}
        </div>
      </div>

      <CertificateCards currentRole={currentRole} userId={user?.role_id} />
      <CustomModal open={openManualCertification} onClose={handleClose}>
        <div className='bg-white min-w-4xl'>
          <ManualCertificationForm handleClose={handleClose} ORGANIZATION_ID={user.organizationId}/>
        </div>
      </CustomModal>
    </div>
  );
};

Certifications.propTypes = {
  currentRole: PropTypes.string.isRequired
};

export default Certifications;
