import React, { useEffect, useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import Cookies from 'js-cookie';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmationModal from '../components/ConfirmationModal';
import { EditNote, Refresh } from '@mui/icons-material';
import { BsEyeFill, BsTrash } from 'react-icons/bs';
import CircularProgress from '@mui/material/CircularProgress';
import Footer from '../components/Footer';
import assessment_img from '../assets/assessment_placeholder.png';
import { Button, Card, CardActions, CardContent, CardMedia, Typography } from '@mui/material';
import axiosInstance from '../utils/axiosInstance';

const QuestionsSetting = ({ role }) => {
  const api_link = import.meta.env.VITE_REACT_APP_API_LINK_VLEARNED;
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = useMemo(() => JSON.parse(Cookies.get('user_details')), []);
  const { USER_ID } = useParams();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [quizToDelete, setQuizToDelete] = useState(null);
  const [studentProgress, setStudentProgress] = useState({});

  const fetchQuizzesAndProgress = async () => {
  try {
    const userDataEndpoint = role === 'Student'
      ? `${api_link}/students/user-student/${USER_ID}`
      : role === 'Administrator' ? `${api_link}/organizations/single_organization/${user?.organizationId}`
      : role === 'Super Administrator' ?
      `${api_link}/assessments`
      : role === 'Teacher' `${api_link}/organizations/single_organization/${user?.organizationId}`;

    const [quizzesResponse, userResponse] = await Promise.all([
      axiosInstance.get('assessments'),
      axiosInstance.get(userDataEndpoint),
    ]);

    const quizzesData = quizzesResponse.data.data || [];
    const uniqueQuizzes = new Set(quizzesData.map(quiz => quiz.assessment_id));
    const assessments = userResponse.data.data.subjects.flatMap(subject => subject.assessments) || [];

    const assessmentDetails = await Promise.all(
      assessments.map(assessment =>
        axiosInstance.get(`assessments/${assessment}`).then(res => res.data.data).catch(() => null)
      )
    );
    // Merge assessmentDetails only if they are not already in quizzes
    const uniqueAssessments = assessmentDetails.filter(assessment => assessment && uniqueQuizzes.has(assessment.assessment_id))

    // Update the state with unique quizzes
    setQuizzes(prev => [
      ...prev,
      ...uniqueAssessments.filter(assessment => !prev.some(quiz => quiz.assessment_id === assessment.assessment_id))
    ]);

    if (role === 'Student') {
      const progressResults = await Promise.all(
        quizzesData.map(async quiz => {
          try {
            const progressResponse = await axiosInstance.get(
              `assessments/assessments/${quiz.assessment_id}/submissions/${user?.studentId}`
            );
            return { quizId: quiz.assessment_id, progress: progressResponse.data.data };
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
    }
  } catch (error) {
    setStudentProgress({})
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchQuizzesAndProgress();
  }, [role, USER_ID, user?.organizationId]);

  const handleDeleteQuiz = async () => {
    if (quizToDelete) {
      try {
        await axiosInstance.post(`assessments/delete-assessment/${quizToDelete}`);
        setQuizzes(prev => prev.filter(quiz => quiz.assessment_id !== quizToDelete));
        alert('Quiz deleted successfully!');
      } catch (error) {
        setQuizzes([])
        alert('Failed to delete the quiz. Please try again.');
      } finally {
        setIsModalOpen(false);
        setQuizToDelete(null);
      }
    }
  };

  const openModal = quizId => {
    setQuizToDelete(quizId);
    setIsModalOpen(true);
  };

  const renderStudentActions = quiz => {
    const progress = studentProgress[quiz.assessment_id];

    return progress ? (
      <div className="flex flex-col">
        <div className="flex justify-between mb-3">
          <span>Score: <b>{progress.score}%</b></span>
          <span className={`font-bold ${progress.status === 'PASSED' ? 'text-green-500' : 'text-red-500'}`}>
            {progress.status}
          </span>
        </div>
        {quiz.allowRedo && (
          <Link to={`/user/${user.user}/quiz/${quiz.assessment_id}/redo`} onClick={() => localStorage.setItem('redo', true)} className="p-2 bg-green-800 hover:bg-green-500 text-white rounded text-sm px-6 w-40">
            <Refresh /> Redo Quiz
          </Link>
        )}
      </div>
    ) : (
      <Link to={`/user/${user.user}/quiz/${quiz.assessment_id}`} className="p-2 bg-gray-800 hover:bg-[#ff5e00] text-white rounded text-sm px-6">
        Attempt Quiz
      </Link>
    );
  };

  const formatTime = (time) => {
    const [hour, minute] = time.split(':');
    const formattedHour = hour % 12 || 12;
    const amPm = hour < 12 ? 'AM' : 'PM';
    return `${formattedHour}:${minute} ${amPm}`;
  };

  return (
    <div className="flex flex-col w-full min-h-[84vh]">
      <div className="flex-grow w-full h-full bg-slate-200">
        <div className="md:p-4 h-full w-full bg-slate-200 p-4">
          <h3 className="mb-2 text-lg font-semibold">All Assessments</h3>
          {loading ? (
            <div className="flex justify-center items-center h-96">
              <CircularProgress size={24} />
            </div>
          ) : quizzes.length === 0 ? (
            <div className="p-4 bg-red-400 rounded border border-red-500 w-full text-white text-center font-bold">
              No quizzes yet
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4">
              {quizzes.map((quiz, i) => (
                <Card key={i} className="rounded shadow-lg hover:shadow-3xl bg-[#0d1321]" style={{ backgroundColor: '#0d1321' }}>
                  <CardMedia image={assessment_img} alt="assessment" className="w-full h-52 bg-gray-200" />
                  <CardContent className="p-3 px-5 text-white">
                    <Typography variant="h5" className="pb-2 font-bold mb-10">{quiz.name}</Typography>
                    <Typography variant="body2" className="pb-2 font-bold mb-10">
                      <p>{quiz.dueDate && `Start date: ${quiz.dueDate.slice(0, 10)}`} {quiz.endDate && ` - End date: ${quiz.endDate.slice(0, 10)}`}</p>
                      <p>{quiz.startTime && `${formatTime(quiz.startTime)}`} {quiz.endTime && ` - ${formatTime(quiz.endTime)}`}</p>
                    </Typography>
                    {role === 'Student' && renderStudentActions(quiz)}
                    {(role === 'Teacher' || role === 'Administrator' || role === 'Super Administrator') && (
                      <CardActions className="flex flex-wrap gap-2 w-full">
                        <Button onClick={() => navigate(`/user/${USER_ID}/quiz/${quiz.assessment_id}/edit`)} size="small" variant="contained">
                          <EditNote />
                        </Button>
                        <Button onClick={() => openModal(quiz.assessment_id)} size="large" color="error" variant="contained">
                          <BsTrash />
                        </Button>
                        <Link to={`/user/${USER_ID}/quiz/${quiz.assessment_id}/submissions`} className="p-2 bg-green-600 hover:bg-green-700 rounded text-sm">
                          Submissions
                        </Link>
                        <Button onClick={() => navigate(`/user/${USER_ID}/quiz/${quiz.assessment_id}/view`)} size="small" color="secondary" variant="contained">
                          <BsEyeFill /> View
                        </Button>
                      </CardActions>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          <ConfirmationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onConfirm={handleDeleteQuiz} />
        </div>
      </div>
      <div className="w-full my-4">
        <Footer />
      </div>
    </div>
  );
};

QuestionsSetting.propTypes = {
  role: PropTypes.string.isRequired,
};

export default QuestionsSetting;
