import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import axiosInstance from './axiosInstance';

const PaymentContext = createContext();

export const usePayment = () => useContext(PaymentContext);

const PaymentProvider = ({ children }) => {
    const { user } = useAuth();
    const [payments, setPayments] = useState([]);
    const [monthlyAssessments, setMonthlyAssessments] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchPaymentDetails = async () => {
        try {
            const res = await axiosInstance.get(`/payments/organization/${user.organizationId}`);
            setPayments(res.data.data || []);
        } catch (err) {
            setError('Failed to fetch payment details.');
        }
    };

    const fetchMonthlyAssessments = async () => {
        try {
            const res = await axiosInstance.get(`/assessments/organization/${user.organizationId}/monthly`);
            setMonthlyAssessments(res.data.data?.length || 0);
        } catch (err) {
            if (err.response?.status === 400) {
                setMonthlyAssessments(0);
            } else {
                setError('Failed to fetch monthly assessments.');
            }
        }
    };

    // Refresh both
    const refresh = async () => {
        if (!user?.organizationId) return;
        setLoading(true);
        try {
            await Promise.all([
                fetchPaymentDetails(),
                fetchMonthlyAssessments()
            ]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refresh();
    }, [user]);

    const latestPackage = payments.length > 0 ? payments[0] : null;
    const currentPackageName = latestPackage?.plan_name || "Basic";
    const currentPackageId = latestPackage?.payment_id || null;

    const packageLimits = {
        "Vbuilder Basic": {
            assessments: 50,
            questionTypes: [
                { type: "Multiple Choice (MCQ)", count: 0 },
                { type: "True/False", count: 0 },
                { type: "Fill in the Blanks", count: 0 },
                { type: "Matching Pairs", count: 0 },
                { type: "Short Answers", count: 0 },
            ],
        },
        "Vbuilder Professional": {
            assessments: 500,
            questionTypes: [{ type: "Multiple Choice (MCQ)", count: 0 },
            { type: "True/False", count: 0 },
            { type: "Fill in the Blanks", count: 0 },
            { type: "Matching Pairs", count: 0 },
            { type: "Short Answers", count: 0 },
            { type: "Crosswords and Puzzles", count: 0 },
            { type: "Essay Questions", count: 0 },
            { type: "Drag & Drop", count: 0 },
            { type: "Image-Based Questions", count: 0 },
            { type: "Case Studies", count: 0 }
            ],
        },
        "Vbuilder Enterprise": {
            assessments: Infinity,
            questionTypes: [
                { type: "Multiple Choice (MCQ)", count: 0 },
                { type: "True/False", count: 0 },
                { type: "Essay Questions", count: 0 },
                { type: "Short Answers", count: 0 },
                { type: "Fill in the Blanks", count: 0 },
                { type: "Crosswords and Puzzles", count: 0 },
                { type: "Interactive Simulations", count: 0 },
                { type: "Peer Review", count: 0 },
                { type: "Case Studies", count: 0 },
                { type: "Project-Based", count: 0 },
                { type: "Matching Pairs", count: 0 },
                { type: "Image-Bassed Questions", count: 0 },
                { type: "Drag & Drop", count: 0 },
                { type: "Video Response", count: 0 },
                { type: "Audio Recordings", count: 0 },
                { type: "Coding", count: 0 },
                { type: "Group Assignments", count: 0 },
                { type: "Role Play", count: 0 },
                { type: "VR Assignments", count: 0 },
                { type: "Annotated Texts", count: 0 },
                { type: "Debates", count: 0 },
                { type: "Mind Maps", count: 0 },
                { type: "Data Analysis", count: 0 },
                { type: "Interactive Diagrams", count: 0 },
                { type: "Creative Writing", count: 0 },
                { type: "Presentations", count: 0 },
                { type: "Reflective Journals", count: 0 },
                { type: "Translation Assignments", count: 0 },
                { type: "Cultural Analysis", count: 0 },
                { type: "Survey-Based", count: 0 },
                { type: "Public Speaking", count: 0 },
                { type: "Virtual Field Trips", count: 0 },
                { type: "Interview Assignments", count: 0 },
                { type: "Scenario-Based Assignment", count: 0 },
                { type: "Lab Reports", count: 0 },
                { type: "Interactive Games", count: 0 },
                { type: "Timeline Assignments", count: 0 }
            ],
        }
    };

    const allowedLimit = packageLimits[currentPackageName]?.assessments ?? 0;
    const questionTypes = packageLimits[currentPackageName]?.questionTypes || [];
    const isAssessmentLimitExceeded = allowedLimit !== Infinity && monthlyAssessments >= allowedLimit;
    const isSubscriptionActive = latestPackage?.status === 'active';

    return (
        <PaymentContext.Provider value={{
            payments,
            monthlyAssessments,
            isAssessmentLimitExceeded,
            currentPackageName,
            currentPackageId,
            allowedLimit,
            isSubscriptionActive,
            questionTypes,
            loading,
            error,
            refresh,
        }}>
            {children}
        </PaymentContext.Provider>
    );
};

export default PaymentProvider;
