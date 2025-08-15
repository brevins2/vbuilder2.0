import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmationModal from './ConfirmationModal';
import { EditNote, Refresh } from '@mui/icons-material';
import { BsEyeFill, BsTrash } from 'react-icons/bs';
import CircularProgress from '@mui/material/CircularProgress';
import Cookies from 'js-cookie';
import assessment_img from '../assets/assessment_placeholder.png';
import { Button, Card, CardActions, CardContent, CardMedia, Typography } from '@mui/material';
import axiosInstance from '../utils/axiosInstance';
import PropTypes from 'prop-types';

const AllQuestions = ({ role }) => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = useMemo(() => JSON.parse(Cookies.get('user_details')), []);
  const { USER_ID } = useParams();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [quizToDelete, setQuizToDelete] = useState(null);
  const [studentProgress, setStudentProgress] = useState({});

  const fetchQuizzes = async () => {
    try {
      const response = await axiosInstance.get(`assessments`);
      setQuizzes(response.data.data || []);
    } catch (error) {
      setQuizzes([]);
      console.error('Error fetching quizzes:', error);
    }
  };

  const getOrganizationalData = async () => {
    try {
      const endpoint =
        role === 'Student'
          ? `students/user-student/${USER_ID}`
          : `organizations/single_organization/${user?.organizationId}`;
      
      const response = await axiosInstance.get(endpoint);
      const assessments = (role === 'Student'
        ? response.data.data.subjects.flatMap(subject => subject.assessments)
        : response.data.data.subjects.flatMap(subject => subject.assessments)
      ) || [];

      const assessmentDetails = await Promise.all(
        assessments.map(assessment =>
          axiosInstance.get(`assessments/${assessment}`).then(res => res.data.data).catch(() => null)
        )
      );

      setQuizzes(assessmentDetails.filter(Boolean));
    } catch (error) {
      console.error('Error fetching organizational data:', error);
    }
  };

  const fetchProgress = async () => {
    if (role !== 'Student' || quizzes.length === 0) return;

    try {
      const progressResults = await Promise.all(
        quizzes.map(async quiz => {
          try {
            const response = await axiosInstance.get(`assessments/${quiz.assessment_id}/submissions/${user?.studentId}`);
            console.log(response)
            return { quizId: quiz.assessment_id, progress: response.data.data };
          } catch {
            return { quizId: quiz.assessment_id, progress: null };
          }
        })
      );

      const progressData = progressResults.reduce((acc, { quizId, progress }) => {
        if (progress) acc[quizId] = progress;
        return acc;
      }, {});

      setStudentProgress(progressData);
    } catch (error) {
      console.error('Error fetching student progress:', error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (role === 'Super Administrator') {
          await fetchQuizzes();
        } else {
          await getOrganizationalData();
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [role, USER_ID, user?.organizationId]);

  useEffect(() => {
    fetchProgress();
  }, [quizzes]);

  const handleDeleteQuiz = async () => {
    try {
      if (quizToDelete) {
        await axiosInstance.post(`assessments/delete-assessment/${quizToDelete}`);
        setQuizzes(prev => prev.filter(quiz => quiz.assessment_id !== quizToDelete));
        alert('Quiz deleted successfully!');
      }
    } catch (error) {
      console.error('Error deleting quiz:', error);
      alert('Failed to delete the quiz. Please try again.');
    } finally {
      setIsModalOpen(false);
      setQuizToDelete(null);
    }
  };

  const openModal = quizId => {
    setQuizToDelete(quizId);
    setIsModalOpen(true);
  };

  const renderStudentActions = quiz => {
    const progress = studentProgress[quiz.assessment_id];

    return progress ? (
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <span>Score: <b>{progress.score}%</b></span>
          <span className={`font-bold ${progress.status === 'Passed' ? 'text-green-500' : 'text-red-500'}`}>
            {progress.status}
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full">
          <Link 
            to={`/account/user/${user.user}/quiz/${quiz.assessment_id}/my-results`} 
            className="flex-1 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm text-center"
          >
            <BsEyeFill className="inline mr-1" /> View Results
          </Link>
          {quiz?.allowRedo && (
            <Link 
              to={`/account/user/${user.user}/quiz/${quiz.assessment_id}/redo`} 
              onClick={() => localStorage.setItem('redo', true)} 
              className="flex-1 p-2 bg-green-800 hover:bg-green-500 text-white rounded text-sm text-center"
            >
              <Refresh className="inline mr-1 text-xs" /> Redo Quiz
            </Link>
          )}
        </div>
      </div>
    ) : (
      <Link to={`/account/user/${user.user}/quiz/${quiz.assessment_id}`} className="p-2 bg-gray-800 hover:bg-[#ff5e00] text-white rounded text-sm px-6">
        Attempt Quiz
      </Link>
    );
  };

  return (
    <div className="w-full">
      <h3 className="mb-2 text-lg font-semibold">All Assessments</h3>
      {loading ? (
        <div className="flex justify-center items-center h-96">
          <CircularProgress size={24} />
        </div>
      ) : (
        quizzes.length === 0 ? (
          <div className="p-4 bg-red-400 rounded border border-red-500 w-full text-white text-center font-bold">
            No quizzes yet
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
            {quizzes.map(quiz => (
              <Card key={quiz._id} className="rounded shadow-lg bg-white hover:shadow-3xl">
                <CardMedia image={assessment_img} alt="assessment" className="w-full h-52 bg-gray-200" />
                <CardContent className="p-3 px-5 bg-[#0d1321] text-white">
                  <Typography variant="h5" className="pb-2 font-bold mb-10">{quiz.name}</Typography>
                  <Typography variant="body2" className="pb-2 font-bold mb-10">
                    {quiz.dueDate && `Start date: ${quiz.dueDate.slice(0, 10)}`} - {quiz.endDate && `End date: ${quiz.endDate.slice(0, 10)}`}
                  </Typography>
                  {role === 'Student' && renderStudentActions(quiz)}
                  {(role === 'Teacher' || role === 'Administrator' || role === 'Super Administrator') && (
                    <CardActions className="flex flex-wrap gap-1 w-full">
                      <Button onClick={() => navigate(`/user/${USER_ID}/quiz/${quiz._id}/edit`)} size="small">
                        <EditNote />
                      </Button>
                      <Button onClick={() => openModal(quiz._id)} size="small" color="error">
                        <BsTrash />
                      </Button>
                      <Link to={`/account/user/${USER_ID}/quiz/${quiz.assessment_id}/submissions`} className="p-2 bg-green-600 hover:bg-green-700 rounded text-sm">
                        <BsEyeFill /> Submissions
                      </Link>
                      <Button onClick={() => navigate(`/account/user/${USER_ID}/quiz/${quiz.assessment_id}/view`)} size="small" color="secondary">
                        <BsEyeFill /> View
                      </Button>
                    </CardActions>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )
      )}
      <ConfirmationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onConfirm={handleDeleteQuiz} />
    </div>
  );
};

AllQuestions.propTypes = {
  role: PropTypes.string.isRequired,
};

export default AllQuestions;
