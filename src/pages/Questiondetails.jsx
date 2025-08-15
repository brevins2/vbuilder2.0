import React, { useEffect, useState, useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { FaTimes } from 'react-icons/fa';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';
import Cookies from 'js-cookie';
import PropTypes from 'prop-types';
import QuizForm from '../components/QuizForm';
import Footer from '../components/Footer';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '@/utils/AuthContext';

const Alert = React.forwardRef(function Alert(props, ref) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

const QuestionDetails = ({ role }) => {
  const { ASSESSMENT_ID, USER_ID } = useParams();
  const navigate = useNavigate();
  const location = useLocation()
  const isRedo = location.pathname.endsWith('redo');
  const { user } = useAuth();

  const [quizz, setQuizz] = useState({ questions: [] });
  const [organization, setOrganization] = useState({});
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // 🛡️ Role protection
  useEffect(() => {
    if (!['Student', 'Teacher', 'Administrator'].includes(role)) {
      navigate(`/account/home/${USER_ID}`);
    }
  }, [role, navigate, USER_ID]);

  // 📦 Fetch quiz & org data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [quizRes, orgRes, questionsRes] = await Promise.all([
          axiosInstance.get(`assessments/${ASSESSMENT_ID}`),
          axiosInstance.get(`organizations/single_organization/${user?.organizationId}`),
          axiosInstance.get(`assessments/questions/${ASSESSMENT_ID}`)
        ]);

        let quizData = quizRes.data?.data || {};
        const questionData = questionsRes.data?.data || {};

        // Safely handle questions data
        quizData.questions = Array.isArray(questionData?.questions)
          ? questionData.questions
          : Array.isArray(questionData)
            ? questionData
            : [];

        // Normalize question format with safe option handling
        quizData.questions = quizData.questions.map(q => {
          let options = [];

          if (Array.isArray(q.options)) {
            options = q.options;
          } else if (q.options && typeof q.options === 'object') {
            try {
              options = Object.values(q.options);
            } catch (e) {
              options = [];
            }
          }

          return {
            ...q,
            _id: q.question_id || q._id || Math.random().toString(36).substr(2, 9),
            score: parseFloat(q.score) || 0,
            options
          };
        });

        setQuizz(quizData);
        setOrganization(orgRes.data?.data || {});
      } catch (error) {
        setSnackbar({
          open: true,
          message: 'Failed to load data. Please try again later.',
          severity: 'error'
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [ASSESSMENT_ID, user?.organizationId]);

  // 🧹 Remove redo cookie if not allowed
  useEffect(() => {
    if (isRedo && quizz?.allowRedo === false) {
      Cookies.remove("redo");
    }
  }, [isRedo, quizz?.allowRedo]);

  const submittedIds = useMemo(() => {
    return quizz.theSubmissions?.map(sub => sub.studentId) || [];
  }, [quizz.theSubmissions]);

  const handleQuizSubmit = async (selectedAnswers) => {
    try {
      setLoading(true);

      // Create FormData object
      const formData = new FormData();

      // Add all non-file data
      formData.append('studentId', user?.role_id);
      formData.append('organizationName', organization.title || organization.name || 'Unknown Organization');
      formData.append('organizationId', organization._id || organization.organization_id || '');
      formData.append('organizationLogo', organization.logoUrl || organization.logo || '');
      formData.append('studentName', user?.name || 'Anonymous');
      formData.append('admins', JSON.stringify(
        organization.admins?.length
          ? [organization.admins[0].name, quizz?.author || user?.name]
          : [quizz?.author || user?.name, 'Admin']
      ));

      // Add answers as JSON string
      const answersPayload = selectedAnswers.map(answer => {
        // If answer is a file, we'll handle it separately
        if (answer.answer instanceof File || answer.answer instanceof Blob) {
          return {
            ...answer,
            answer: answer.answer.name // Store filename for reference
          };
        }
        return answer;
      });
      formData.append('answers', JSON.stringify(answersPayload));

      // Collect all file metadata first
      const fileMetadata = selectedAnswers
        .filter(answer => answer.answer instanceof File || answer.answer instanceof Blob)
        .map(answer => ({
          originalName: answer.answer.name,
          questionId: answer.question_id
        }));

      // Add the metadata as a properly stringified JSON
      formData.append('file_metadata', JSON.stringify(fileMetadata));

      // Then add the files
      selectedAnswers.forEach((answer) => {
        if (answer.answer instanceof File || answer.answer instanceof Blob) {
          formData.append('files', answer.answer);
        }
      });

      // Set headers for file upload
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      };

      const response = await axiosInstance.post(
        `assessments/submit-assessment/${ASSESSMENT_ID}`,
        formData,
        config
      );

      setSnackbar({
        open: true,
        message: response.data?.message || 'Quiz submitted successfully',
        severity: 'success'
      });

      setTimeout(() => {
        if (isRedo) Cookies.remove("redo");
        navigate(`/account/questions/${USER_ID}`);
      }, 2000);
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.response?.data?.error || 'Failed to submit quiz. Please try again.',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = (event, reason) => {
    if (reason !== 'clickaway') {
      setSnackbar(prev => ({ ...prev, open: false }));
    }
  };

  return (
    <div className="flex flex-col w-full min-h-[84vh]">
      <div className="flex-grow text-black">
        <div className="p-5 bg-white rounded-lg shadow-lg md:pl-8">
          <div className="flex justify-between items-center mb-5">
            <p className="text-2xl">{isRedo ? 'Redo ' : 'Attempt '}<span className='font-semibold text-orange-500'>{quizz.name}</span></p>
            <Link to={`/account/questions/${USER_ID}`} className="text-red-600 text-lg hover:text-red-800 transition-colors">
              <FaTimes />
            </Link>
          </div>

          {loading ? (
            <div className="p-10 text-center">Loading quiz questions...</div>
          ) : (
            <QuizForm
              isRedo={isRedo}
              quiz={quizz}
              onSubmit={handleQuizSubmit}
              studentId={user?.role_id}
              submittedIds={submittedIds}
            />
          )}
        </div>
      </div>

      <Footer />

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

QuestionDetails.propTypes = {
  role: PropTypes.string.isRequired,
};

export default QuestionDetails;