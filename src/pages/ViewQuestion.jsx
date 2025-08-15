import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Footer from '../components/Footer';
import { useParams } from 'react-router-dom';
import QuestionView from '../components/QuestionView';
import axiosInstance from '../utils/axiosInstance';
import { CircularProgress } from '@mui/material';

const ViewQuestion = ({ role }) => {
  const { ASSESSMENT_ID } = useParams();
  const [quiz, setQuiz] = useState();
  const [loading, setLoading] = useState(true);

  const getAssessmentData = async () => {
    try {
      const response = await axiosInstance.get(`assessments/questions/${ASSESSMENT_ID}`);
      setQuiz(response.data.data);
    } catch (error) {
      console.error('Error fetching assessment data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAssessmentData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center w-full h-screen bg-slate-200">
        <div className="flex flex-col items-center">
          <CircularProgress size={36} aria-label="Loading..." />
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex flex-col w-full min-h-[84vh]">
      <div className="flex-grow w-full h-full bg-slate-200">
        <div className="w-full h-full p-4 bg-slate-200">
          <div className="bg-white rounded-lg shadow-lg">
            <QuestionView quiz={quiz} />
          </div>
        </div>
      </div>
      <div className="w-full my-4">
        <Footer />
      </div>
    </div>
  );
};

ViewQuestion.propTypes = {
  role: PropTypes.string.isRequired,
};

export default ViewQuestion;
