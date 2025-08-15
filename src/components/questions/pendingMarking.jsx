import React, { useEffect, useState } from "react";
import { Button, TextField, CircularProgress, Typography, Paper, Box } from "@mui/material";
import axiosInstance from "@/utils/axiosInstance";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Code, ImageIcon, VideoIcon, AudioLines, FileText, ChevronLeft } from 'lucide-react';
import { useAuth } from "@/utils/AuthContext";
import { toast } from "sonner";
import { ToastContainer } from "react-toastify";

const PendingMarking = () => {
    const [assessmentDetails, setAssessmentDetails] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [submission, setSubmission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { ASSESSMENT_ID, STUDENT_ID } = useParams();
    const [scores, setScores] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError("");
                
                // Fetch assessment details and questions
                const assessmentRes = await axiosInstance.get(`assessments/questions/${ASSESSMENT_ID}`);
                if (assessmentRes.data.data && assessmentRes.data.data.assessment && assessmentRes.data.data.questions) {
                    setAssessmentDetails(assessmentRes.data.data.assessment);
                    setQuestions(assessmentRes.data.data.questions);
                } else {
                    throw new Error("Assessment details or questions not found");
                }

                // Fetch student submission
                const submissionRes = await axiosInstance.get(`assessments/${ASSESSMENT_ID}/submissions/${STUDENT_ID}`);
                if (submissionRes.data.data) {
                    setSubmission(submissionRes.data.data);
                    const initialScores = {};
                    submissionRes.data.data.answers.forEach(answer => {
                        initialScores[answer.question_id] = answer.score || 0;
                    });
                    setScores(initialScores);
                } else {
                    throw new Error("No submission found for this student");
                }
                
                setLoading(false);
            } catch (err) {
                setError(err.response?.data?.error || err.message || "Failed to fetch data. Please try again.");
                setLoading(false);
            }
        };
        
        fetchData();
    }, [ASSESSMENT_ID, STUDENT_ID]);

    const handleScoreChange = (questionId, value) => {
        const question = questions.find(q => q.question_id === questionId);
        const maxScore = question?.score || 0;
        const numericValue = Math.min(Math.max(0, parseFloat(value) || 0), maxScore);
        
        setScores(prev => ({
            ...prev,
            [questionId]: numericValue
        }));
    };

    const handleSubmitMarks = async () => {
        try {
            setIsSubmitting(true);
            
            // Prepare the submission data
            const submissionData = {
                assessment_id: ASSESSMENT_ID,
                student_id: STUDENT_ID,
                scores: questions.map(question => ({
                    question_id: question.question_id,
                    score: scores[question.question_id] || 0
                }))
            };

            await axiosInstance.post(`assessments/manual-grading/${ASSESSMENT_ID}/${submission.submission_id}`, submissionData);

            toast.success("Marks submitted successfully!");
            navigate(`/account/user/${user.user_id}/quiz/${ASSESSMENT_ID}/submissions`)
        } catch (err) {
            toast("Failed to submit marks. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderQuestionAnswer = (question, userAnswer) => {
        const questionType = question.type || 'Multiple Choice (MCQ)';
        const userResponse = userAnswer?.selectedOption || userAnswer?.answer;

        const getQuestionIcon = () => {
            switch (questionType) {
                case 'Coding': return <Code className="h-4 w-4 mr-2" />;
                case 'Image-Based Questions': return <ImageIcon className="h-4 w-4 mr-2" />;
                case 'Video Response': return <VideoIcon className="h-4 w-4 mr-2" />;
                case 'Audio Recordings': return <AudioLines className="h-4 w-4 mr-2" />;
                case 'Essay Questions':
                case 'Short Answers':
                case 'Reflective Journals': return <FileText className="h-4 w-4 mr-2" />;
                default: return null;
            }
        };

        const renderDefaultAnswer = () => (
            <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
                <pre style={{ fontSize: '0.875rem', overflowX: 'auto' }}>
                    {JSON.stringify(userResponse || 'No answer provided', null, 2)}
                </pre>
            </Box>
        );

        switch (questionType) {
            case 'Multiple Choice (MCQ)':
            case 'True/False':
                return (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {question.options?.map((option, idx) => {
                            const isSelected = typeof userResponse === 'string' ? 
                                userResponse === option : 
                                JSON.stringify(userResponse) === JSON.stringify(option);
                            const isAnswer = option === question.answer;

                            return (
                                <Paper 
                                    key={idx} 
                                    elevation={1}
                                    sx={{ 
                                        p: 2,
                                        border: 1,
                                        borderColor: isSelected && isAnswer ? 'success.light' : 
                                                     isSelected ? 'error.light' : 
                                                     isAnswer ? 'success.light' : 'divider',
                                        bgcolor: isSelected && isAnswer ? 'success.lightest' : 
                                                 isSelected ? 'error.lightest' : 
                                                 isAnswer ? 'action.hover' : 'background.paper'
                                    }}
                                >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography>{option}</Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            {isSelected && <Typography variant="caption">(Your Answer)</Typography>}
                                            {isAnswer && <Typography color="success.main">✓</Typography>}
                                        </Box>
                                    </Box>
                                </Paper>
                            );
                        })}
                    </Box>
                );

            case 'Fill in the Blanks':
            case 'Short Answers':
                return (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Paper elevation={1} sx={{ p: 2, border: 1, borderColor: 'divider' }}>
                            <Typography fontWeight="medium">Your answer:</Typography>
                            <Typography color="success.main">{userResponse || 'No answer provided'}</Typography>
                        </Paper>
                        <Paper elevation={1} sx={{ p: 2, border: 1, borderColor: 'success.light', bgcolor: 'success.lightest' }}>
                            <Typography fontWeight="medium">Correct answer:</Typography>
                            <Typography>{question.answer}</Typography>
                        </Paper>
                    </Box>
                );

            case 'Essay Questions':
            case 'Reflective Journals':
                return (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Paper elevation={1} sx={{ p: 2, border: 1, borderColor: 'divider' }}>
                            <Typography fontWeight="medium">Your response:</Typography>
                            <Typography whiteSpace="pre-line">{userResponse || 'No answer provided'}</Typography>
                        </Paper>
                        {question.answer && (
                            <Paper elevation={1} sx={{ p: 2, border: 1, borderColor: 'success.light', bgcolor: 'success.lightest' }}>
                                <Typography fontWeight="medium">Model answer:</Typography>
                                <Typography whiteSpace="pre-line">{question.answer}</Typography>
                            </Paper>
                        )}
                    </Box>
                );

            case 'Coding':
                return (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Paper elevation={1} sx={{ p: 2, fontFamily: 'monospace', fontSize: '0.875rem', overflowX: 'auto' }}>
                            <pre>{userResponse || 'No code submitted'}</pre>
                        </Paper>
                    </Box>
                );

            default:
                return renderDefaultAnswer();
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography color="error" variant="h6" gutterBottom>
                    Error Loading Data
                </Typography>
                <Typography color="text.secondary" paragraph>
                    {error}
                </Typography>
                <Button variant="outlined" component={Link} to={`/account/questions/${user.user_id}/quiz/${ASSESSMENT_ID}/submissions`} startIcon={<ChevronLeft size={20} />}>
                    Back to submissions
                </Button>
            </Box>
        );
    }

    if (!assessmentDetails || !questions.length || !submission) {
        return (
            <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography color="error" variant="h6" gutterBottom>
                    Data Not Available
                </Typography>
                <Typography color="text.secondary" paragraph>
                    Could not load the necessary details for this assessment.
                </Typography>
                <Button variant="outlined" component={Link} to={`/account/questions/${user.user_id}/quiz/${ASSESSMENT_ID}/submissions`} startIcon={<ChevronLeft size={20} />}>
                    Back to submissions
                </Button>
            </Box>
        );
    }

    return (
        <Box sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" component="h1">
                    Marking Assessment: {assessmentDetails.name}
                </Typography>
                <Button variant="outlined" component={Link} to={`/account/questions/${user.user_id}/quiz/${ASSESSMENT_ID}/submissions`} startIcon={<ChevronLeft size={20} />}>
                    Back to submissions
                </Button>
            </Box>

            <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
                <Typography variant="h6" gutterBottom>Assessment Information</Typography>
                <Typography><strong>Student:</strong> {submission.student_name || "Unknown Student"}</Typography>
                <Typography><strong>Submitted:</strong> {new Date(submission.submittedAt).toLocaleString()}</Typography>
                <Typography><strong>Total Questions:</strong> {questions.length}</Typography>
            </Paper>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {questions.map((question, index) => {
                    const userAnswer = submission.answers.find(a => a.question_id === question.question_id);
                    const maxScore = question.score || 0;
                    const currentScore = scores[question.question_id] || 0;

                    return (
                        <Paper key={question.question_id} elevation={2} sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                <Typography variant="h6">
                                    Question {index + 1} ({question.type})
                                </Typography>
                                <Typography>
                                    Max Score: {maxScore}
                                </Typography>
                            </Box>

                            <Typography variant="body1" paragraph sx={{ whiteSpace: 'pre-line', mb: 2 }}>
                                {question.question}
                            </Typography>

                            <Box sx={{ mb: 3 }}>
                                <Typography variant="subtitle1" gutterBottom>
                                    Student's Answer:
                                </Typography>
                                {renderQuestionAnswer(question, userAnswer)}
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <TextField
                                    label="Score"
                                    type="number"
                                    size="small"
                                    value={currentScore}
                                    onChange={(e) => handleScoreChange(question.question_id, e.target.value)}
                                    inputProps={{
                                        min: 0,
                                        max: maxScore,
                                        step: 0.5
                                    }}
                                    sx={{ width: 120 }}
                                />
                                <Typography variant="body2" color="text.secondary">
                                    / {maxScore} points
                                </Typography>
                            </Box>
                        </Paper>
                    );
                })}
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
                <Button variant="contained" color="primary" size="large" onClick={handleSubmitMarks} disabled={isSubmitting}>
                    {isSubmitting ? (
                        <>
                            <CircularProgress size={24} sx={{ mr: 1 }} />
                            Submitting...
                        </>
                    ) : (
                        'Submit All Marks'
                    )}
                </Button>
            </Box>

            <ToastContainer />
        </Box>
    );
};

export default PendingMarking;