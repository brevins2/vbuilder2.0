import axiosInstance from '@/utils/axiosInstance';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

const ManualCertificationForm = ({ handleClose, ORGANIZATION_ID }) => {
    const [students, setStudents] = useState([]);
    const [assessments, setAssessments] = useState([]);
    const [organization, setOrganization] = useState(null);

    const [formData, setFormData] = useState({
        student_id: '',
        assessment_id: '',
        issued_at: '',
    });

    const handleChange = (key, value) => {
        setFormData((prev) => ({
            ...prev,
            [key]: value
        }));
    };

    const fetchInitialData = async () => {
        try {
            const [studentsRes, assessmentsRes, orgRes] = await Promise.all([
                axiosInstance.get(`students/organization-students/${ORGANIZATION_ID}`),
                axiosInstance.get(`assessments/organization/${ORGANIZATION_ID}`),
                axiosInstance.get(`organizations/single_organization/${ORGANIZATION_ID}`)
            ]);

            setStudents(studentsRes.data.data || []);
            setAssessments(assessmentsRes.data.data || []);
            setOrganization(orgRes.data.data || null);
        } catch (err) {
            setStudents([]);
            setAssessments([]);
            setOrganization(null);
        }
    };

    useEffect(() => {
        fetchInitialData();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const selectedStudent = students.find((s) => s.student_id === formData.student_id);
        const selectedAssessment = assessments.find((a) => a.assessment_id === formData.assessment_id);

        const payload = {
            ...formData,
            student_name: selectedStudent?.name || '',
            assessment_name: selectedAssessment?.name || '',
            instructor_id: selectedAssessment?.instructor_id || '',
            organization_id: organization?.organization_id || '',
            organization_name: organization?.title || '',
            organization_logo: organization?.logo_url || '',
            issued_at: formData.issued_at
        };

        console.log('Certificate Data:', payload);
        try {
            const response = await axiosInstance.post('/certificates/generate_certificate', payload)
            console.log(response.data)
            toast.success('Certificate awarded successfully')
            setTimeout(() => handleClose(), 2000);
        } catch (e) {
            console.log(e.response.data || e);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 p-6 w-full">
            <h2 className="text-xl font-semibold mb-4">Award Certificate</h2>

            <div>
                <label className="block text-sm font-medium mb-1">Student</label>
                <select className="w-full border rounded px-3 py-2" value={formData.student_id} onChange={(e) => handleChange('student_id', e.target.value)} required>
                    <option value="">Select student</option>
                    {students.map((s) => (
                        <option key={s.student_id} value={s.student_id}>{s.name}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Assessment</label>
                <select className="w-full border rounded px-3 py-2" value={formData.assessment_id} onChange={(e) => handleChange('assessment_id', e.target.value)} required>
                    <option value="">Select assessment</option>
                    {assessments.map((a) => (
                        <option key={a.assessment_id} value={a.assessment_id}>{a.name}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Issued Date (optional)</label>
                <input type="date" className="w-full border rounded px-3 py-2" value={formData.issued_at} onChange={(e) => handleChange('issued_at', e.target.value)} />
            </div>

            <div className="mt-6">
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                    Award Certificate
                </button>
            </div>
        </form>
    );
};

export default ManualCertificationForm;
