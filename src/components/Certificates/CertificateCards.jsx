import { useEffect, useState } from "react";
import Certificate from "./certificates";
import axiosInstance from "../../utils/axiosInstance";
import PropTypes from "prop-types";
import { useAuth } from "../../utils/AuthContext";
import Vlogo from '../../assets/vbuilderlogo.png';
import { Loader2 } from "lucide-react";

// Shadcn UI Components
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Alert, AlertDescription } from "../ui/alert";
import { Dialog, DialogContent } from "../ui/dialog";
import { Badge } from "../ui/badge";
import { Modal } from "@mui/material";

const CertificateCards = ({ currentRole, userId }) => {
    const { user } = useAuth();
    const [certificates, setCertificates] = useState([]);
    const [selectedCertificate, setSelectedCertificate] = useState(null);
    const [openModal, setOpenModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [useDummyData, setUseDummyData] = useState(false);
    const [generatingDb, setGeneratingDb] = useState(false);

    const handleCardClick = (certificate) => {
        setSelectedCertificate(certificate);
        setOpenModal(true);
    };

    const handleClose = () => {
        setOpenModal(false);
        setSelectedCertificate(null);
    };

    // Generate dummy data for testing and demo purposes
    const generateDummyCertificates = () => {
        const dummyData = [
            {
                id: "cert-123",
                userName: user?.name || "John Doe",
                courseTitle: "Web Development Fundamentals",
                date: new Date().toLocaleDateString(),
                admins: ["Administrator"],
                logo: Vlogo,
                organizationName: "VLearned Academy"
            },
            {
                id: "cert-456",
                userName: user?.name || "John Doe",
                courseTitle: "React and Modern JavaScript",
                date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
                admins: ["Administrator", "Instructor"],
                logo: Vlogo,
                organizationName: "VLearned Academy"
            },
            {
                id: "cert-789",
                userName: user?.name || "John Doe",
                courseTitle: "Backend Development with Node.js",
                date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toLocaleDateString(),
                admins: ["Administrator"],
                logo: Vlogo,
                organizationName: "VLearned Academy"
            }
        ];
        return dummyData;
    };

    const fetchCertificates = async () => {
        setLoading(true);
        setError(null);

        try {
            let response;

            const admins = await axiosInstance.get(`organizations/organization_admins/${user.organizationId}`);

            if (currentRole === 'Student') {
                response = await axiosInstance.get(`certificates/student/${userId || user?.role_id}`);
            } else if (currentRole === 'Teacher') {
                response = await axiosInstance.get(`certificates/author/${userId || user?.role_id}`);
            } else if (currentRole === 'Administrator' || currentRole === 'Super Administrator') {
                response = await axiosInstance.get(`certificates/organization/${user?.organizationId}`);
            } else {
                response = await axiosInstance.get('certificates');
            }

            if (response.data && response.data.data) {
                const formattedCertificates = response.data.data.map(cert => ({
                    id: cert.certificate_id,
                    userName: cert.student_name,
                    courseTitle: cert.assessment.subject.name,
                    date: new Date(cert.issued_at).toLocaleDateString(),
                    admins: Array.isArray(admins.data.data) ? admins.data.data : ["Administrator 1", "Administrator 2"],
                    logo: cert.organization_logo,
                    organizationName: cert.organization_name
                }));

                setCertificates(formattedCertificates);
                setUseDummyData(false);
            }
        } catch (error) {
            if (error.response?.status === 404) {
                setUseDummyData(false);
                setCertificates([]);
            } else if (error.response?.status === 500) {
                const serverError = error.response?.data?.error || "Internal server error";

                if (serverError.includes("student_id does not exist")) {
                    // Special handling for the student_id column error
                    setError("Database schema issue: The student_id column is missing. Please run the migrations script to fix this.");
                } else {
                    setError(`Server error: ${serverError}`);
                }

                setCertificates([]);
            } else {
                // For other errors
                setError("Failed to load certificates. " + (error.response?.data?.message || error.message));
                setCertificates([]);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCertificates();
    }, [currentRole, userId]);

    const handleGenerateDummy = () => {
        setCertificates(generateDummyCertificates());
        setUseDummyData(true);
        setError(null);
    };

    // Generate real certificates in the database
    const handleGenerateInDatabase = async () => {
        setGeneratingDb(true);
        try {
            // Call the server endpoint to generate sample certificates
            const response = await axiosInstance.post('certificates/generate-samples', {
                user_id: user?.user_id || user?.user,
                organization_id: user?.organizationId
            });

            if (response.data && response.data.status === "OK") {
                // Fetch the newly created certificates
                fetchCertificates();
            }
        } catch (error) {
            // Handle different error types
            if (error.response?.status === 500) {
                const serverError = error.response?.data?.error || "Internal server error";

                if (serverError.includes("student_id does not exist")) {
                    setError("Database schema issue: The student_id column is missing. Please run the migrations script to fix this.");
                } else {
                    setError(`Server error when generating certificates: ${serverError}`);
                }
            } else {
                setError("Failed to generate certificates. " + (error.response?.data?.message || error.message));
            }
        } finally {
            setGeneratingDb(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (error) {
        return (
            <div>
                <Alert variant="destructive" className="my-4">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
                <div className="text-center mt-6 flex flex-col gap-4 items-center">
                    <Button
                        variant="default"
                        onClick={handleGenerateDummy}
                    >
                        View Sample Certificates
                    </Button>
                    <Button
                        variant="outline"
                        onClick={handleGenerateInDatabase}
                        disabled={generatingDb}
                        className="gap-2"
                    >
                        {generatingDb && <Loader2 className="h-4 w-4 animate-spin" />}
                        {generatingDb ? "Creating..." : "Create Real Sample Certificates"}
                    </Button>
                </div>
            </div>
        );
    }

    if (certificates.length === 0) {
        return (
            <div>
                <Alert className="my-4">
                    <AlertDescription className="text-center">
                        No certificates found. Complete assessments to earn certificates.
                    </AlertDescription>
                </Alert>
                {/* <div className="text-center mt-6 flex flex-col gap-4 items-center">
                    <Button
                        variant="default"
                        onClick={handleGenerateDummy}
                    >
                        View Sample Certificates
                    </Button>
                    {currentRole === 'Administrator' &&
                        <Button
                            variant="outline"
                            onClick={handleGenerateInDatabase}
                            disabled={generatingDb}
                            className="gap-2"
                        >
                            {generatingDb && <Loader2 className="h-4 w-4 animate-spin" />}
                            {generatingDb ? "Creating..." : "Create Real Sample Certificates"}
                        </Button>
                    }
                </div> */}
            </div>
        );
    }

    return (
        <div className="mt-4">
            {useDummyData && (
                <Alert className="mb-4">
                    <AlertDescription>
                        Showing sample certificates for demonstration. These are not actual certificates from the database.
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {certificates.map((cert) => (
                    <Card key={cert.id} className="shadow-md hover:shadow-xl transition-shadow transform hover:-translate-y-1 duration-300">
                        <CardContent className="flex flex-col items-center text-center p-6" onClick={() => handleCardClick(cert)}>
                            <div className="cursor-pointer">
                                <img
                                    src={cert.logo || Vlogo}
                                    alt="Organization Logo"
                                    className="w-20 h-20 object-contain rounded-full mb-3"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = Vlogo;
                                    }}
                                />
                                <h3 className="font-bold text-lg mb-2">{cert.courseTitle}</h3>
                                <p className="mt-2 text-sm text-gray-700">
                                    Awarded to: <span className="font-semibold">{cert.userName}</span>
                                </p>
                                <Badge variant="outline" className="mt-2">
                                    {cert.date}
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Certificate Modal */}
            <Modal open={openModal} onOpenChange={handleClose}>
                <div className="flex justify-center items-center h-full w-full">
                    <div className="w-[90%] md:w-[75vw] h-[500px] md:h-[900px] overflow-y-auto p-0 sm:p-1 md:p-6 rounded bg-white">
                        {selectedCertificate ? (
                            <>
                                <Certificate {...selectedCertificate} />
                                <div className="flex justify-end p-4 pt-0">
                                    <Button variant="outline" onClick={handleClose}>
                                        Close
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center justify-center p-6 text-gray-700 text-xl">
                                No certificate selected.
                            </div>
                        )}
                    </div>
                </div>
            </Modal>
        </div>
    );
};

CertificateCards.propTypes = {
    currentRole: PropTypes.string.isRequired,
    userId: PropTypes.string
};

export default CertificateCards;