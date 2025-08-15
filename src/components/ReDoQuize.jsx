import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';
import { TextField, Button, MenuItem, CircularProgress, Typography, List, ListItem, ListItemText } from '@mui/material';
import RichtextEditor from './RichtextEditor';
import { Refresh } from '@mui/icons-material';
import { Card } from './ui/card';

const Alert = React.forwardRef(function Alert(props, ref) {
    return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

const RedoQuiz = ({ quiz, onSubmit }) => {
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [open, setOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [timeLeft, setTimeLeft] = useState(3600); // Default to 1 hour (3600 seconds)
    const [durationCalculated, setDurationCalculated] = useState(true); // Default to true
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Only calculate duration if both startTime and endTime are provided
        if (quiz.startTime && quiz.endTime) {
            try {
                const startTime = new Date(`1970-01-01T${quiz.startTime}:00`);
                const endTime = new Date(`1970-01-01T${quiz.endTime}:00`);

                // Check if times are valid
                if (!isNaN(startTime.getTime()) && !isNaN(endTime.getTime())) {
                    const durationInSeconds = (endTime - startTime) / 1000;

                    // Ensure we have a positive duration with a minimum of 15 minutes
                    if (durationInSeconds > 0) {
                        setTimeLeft(durationInSeconds);
                    } else {
                        // Default to 1 hour if calculation fails
                        setTimeLeft(3600);
                    }
                } else {
                    // If times are invalid, use default
                    setTimeLeft(3600);
                }
            } catch (error) {
                console.error("Error calculating duration:", error);
                setTimeLeft(3600);
            }
        } else {
            // If missing time data, use default duration
            setTimeLeft(3600);
        }

        setDurationCalculated(true);
    }, [quiz.startTime, quiz.endTime]);

    useEffect(() => {
        if (!durationCalculated) return;

        // Don't auto-submit for retakes, just let timer count down
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, durationCalculated]);

    const handleAutoSubmit = () => {
        alert('Time is up! Submitting the quiz automatically.');
        handleSubmit();
    };

    const handleOptionChange = (questionIndex, selectedOption) => {
        setSelectedAnswers({
            ...selectedAnswers,
            [questionIndex]: selectedOption,
        });
    };

    const handleFillBlankChange = (questionIndex, value) => {
        setSelectedAnswers({
            ...selectedAnswers,
            [questionIndex]: value,
        });
    };

    const handleEssayChange = (questionIndex, value) => {
        setSelectedAnswers({
            ...selectedAnswers,
            [questionIndex]: value,
        });
    };

    const handleMatchingChange = (questionIndex, leftValue, selectedValue) => {
        setSelectedAnswers((prev) => ({
            ...prev,
            [questionIndex]: {
                ...prev[questionIndex],
                [leftValue]: selectedValue,
            },
        }));
    };

    const handleSubmit = (e) => {
        e?.preventDefault();

        const answers = quiz.questions.map((question, index) => ({
            question_id: question.question_id || question._id,
            selectedOption: selectedAnswers[index],
        }));
        setLoading(true);

        onSubmit(answers);

        setTimeout(() => {
            setLoading(false);
        }, 5000);
    };

    const handleRetake = () => {
        setSnackbarMessage('You have already submitted this quiz.');
        setOpen(true);
    };

    const handleClose = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setOpen(false);
    };

    const renderQuestion = (question, index) => {
        const { type, options } = question;

        switch (type) {
            case 'Multiple Choice (MCQ)':
            case 'True/False':
            case 'Fill in the Blanks':
                return (
                    <div className="flex flex-col">
                        {options.map((option, idx) => (
                            <label key={idx} className="mb-1">
                                <input type="radio" name={`question-${index}`} value={option} checked={selectedAnswers[index] === option} onChange={() => handleOptionChange(index, option)} className="mr-2" />
                                {option}
                            </label>
                        ))}
                    </div>
                );

            case 'Short Answers':
            case 'Crosswords and Puzzles':
                return (
                    <TextField variant="outlined" placeholder="Enter your answer" value={selectedAnswers[index] || ''} onChange={(e) => handleFillBlankChange(index, e.target.value)} fullWidth />
                );

            case 'Essay Questions':
            case 'Case Studies':
                return (
                    <div className='my-4'>
                        <RichtextEditor />
                    </div>
                );

            case 'Matching Pairs':
                return (
                    <div>
                        <p className="text-gray-600 italic">Match the items:</p>
                        {options?.map((pair, idx) => (
                            <div key={idx} className="flex justify-between items-center mb-2">
                                <span>{pair.left}</span>
                                <TextField select value={(selectedAnswers[index] && selectedAnswers[index][pair.left]) || ''} onChange={(e) => handleMatchingChange(index, pair.left, e.target.value)} className="ml-2">
                                    {pair.rightOptions.map((option, optIdx) => (
                                        <MenuItem key={optIdx} value={option}>
                                            {option}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </div>
                        ))}
                    </div>
                );

            case 'Project-Based Assignments':
            case 'Peer Review Assignments':
            case 'Interactive Simulations':
                return (
                    <input type="file" onChange={(e) => handleFillBlankChange(index, e.target.files[0])} className="border border-gray-300 p-2 rounded-md w-full" />
                );

            case 'Drag and Drop':
                return (
                    <div>
                        <p>Drag and Drop question type not implemented yet.</p>
                    </div>
                );

            default:
                return <p className="text-gray-500">Unsupported question type.</p>;
        }
    };

    if (!quiz.questions) {
        return <div className='flex justify-center items-center h-screen w-screen'><CircularProgress size={24} /></div>;
    }

    // Always allow access to redo quizzes
    // if (timeLeft <= 0) {
    //     return <p>The quiz is not available at this time. Please try again during the allowed period.</p>;
    // }

    return (
        <div className="p-6 pb-4 bg-white rounded-lg relative overflow-hidden pl-0">
            <div className="mb-4 text-right top-30 right-5 fixed bg-[#7b549a] text-white p-2 shadow-lg rounded z-50">
                Time Left:{" "}
                <b>
                    {Math.floor(timeLeft / 60)}:{timeLeft % 60 < 10 ? "0" : ""}
                    {timeLeft % 60}
                </b>
            </div>

            <Card className="p-6 mb-6 shadow-md">
                <Typography variant="h5" className="font-bold text-gray-800 mb-4">Files/Resources</Typography>
                {quiz?.resources?.length > 0 ? (
                    <List className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                        {quiz?.resources.map((resource, index) => {
                            const fileExtension = resource.url.split('.').pop().toLowerCase();
                            const isImage = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(fileExtension);
                            const isDocument = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'txt'].includes(fileExtension);

                            return (
                                <ListItem key={index} className="py-2 shadow-sm bg-gray-200 flex flex-col space-y-2">
                                    <ListItemText
                                        primary={resource.name}
                                        className="text-gray-700"
                                    />

                                    {isImage ? (
                                        <img
                                            src={resource.url}
                                            alt={resource.name}
                                            className="w-full max-w-md rounded shadow"
                                        />
                                    ) : isDocument ? (
                                        <embed
                                            src={resource.url}
                                            type={`application/${fileExtension === 'txt' ? 'text/plain' : fileExtension === 'doc' || fileExtension === 'docx' ? 'msword' : 'pdf'}`}
                                            width="100%"
                                            height="300px"
                                            className="border rounded"
                                        />
                                    ) : (
                                        <a
                                            href={resource.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-600 hover:underline"
                                        >
                                            View Resource
                                        </a>
                                    )}
                                </ListItem>
                            );
                        })}
                    </List>
                ) : (
                    <Typography variant="body1" className="text-gray-600 text-center">
                        No resources available for this quiz.
                    </Typography>
                )}
            </Card>

            <form onSubmit={handleSubmit}>
                <div className='flex flex-col gap-4'>
                    {quiz.questions.map((question, index) => (
                        <div key={index} className="mb-4 w-full p-4 border border-gray-200 rounded-lg bg-gray-50">
                            <Typography className="mb-2">
                                <span className="pr-2 font-bold">{index + 1}. </span>
                                {question.question} <b>({question.score} points)</b>
                            </Typography>
                            {renderQuestion(question, index)}
                        </div>
                    ))}
                </div>

                <div className="flex justify-end mt-6">
                    {loading ?
                        <Button disabled variant="contained" color="error" className='flex gap-2'>
                            Submitting .......
                        </Button>
                        :
                        <Button variant="contained" color="error" onClick={handleSubmit} className='flex gap-2'>
                            <Refresh /> {"  "} <span>Retake Quiz</span>
                        </Button>
                    }
                </div>
            </form>
            <Snackbar open={open} autoHideDuration={3000} onClose={handleClose}>
                <Alert onClose={handleClose} severity="info" sx={{ width: '100%' }}>
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </div>
    );
};

RedoQuiz.propTypes = {
    quiz: PropTypes.shape({
        name: PropTypes.string,
        startTime: PropTypes.string.isRequired,
        endTime: PropTypes.string.isRequired,
        questions: PropTypes.arrayOf(
            PropTypes.shape({
                _id: PropTypes.string,
                question: PropTypes.string,
                options: PropTypes.array,
                answer: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
                score: PropTypes.number,
                type: PropTypes.string,
            }),
        ),
    }),
    onSubmit: PropTypes.func,
};

export default RedoQuiz;
