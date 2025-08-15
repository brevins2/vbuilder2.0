import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import PropTypes from 'prop-types';
import { FaInfo, FaPlus, FaTimes } from 'react-icons/fa';
import SubjectCreatorDialogBody from './SubjectCreatorDialogBody';
import { Card, Grid } from '@mui/material';
import axiosInstance from '../utils/axiosInstance';
import { toast, ToastContainer } from 'react-toastify';
import { useAuth } from '../utils/AuthContext';

const AddMCQQuestions = ({ role }) => {
    const [quizTitle, setQuizTitle] = useState('');
    const [description, setDescription] = useState('');
    const [instructions, setInstructions] = useState('');
    const [maxScore, setMaxScore] = useState('');
    const [weightage, setWeightage] = useState('');
    const [numQuestionsInput, setNumQuestionsInput] = useState('');
    const [numQuestions, setNumQuestions] = useState('');
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [questions, setQuestions] = useState([]);
    const [isReviewStep, setIsReviewStep] = useState(false);
    const [isQuizDetailsStepCompleted, setIsQuizDetailsStepCompleted] = useState(false);
    const [editingIndex, setEditingIndex] = useState(null);
    const { user } = useAuth();
    const [addSubject, setAddSubject] = useState(false);
    const [subjects, setSubjects] = useState([]);
    const [subjectId, setSubjectId] = useState('');
    const [questionData, setQuestionData] = useState({
        Question: '',
        OptionA: '',
        OptionB: '',
        OptionC: '',
        OptionD: '',
        CorrectAnswer: '',
        Difficulty: '',
        Score: '',
    });

    useEffect(() => {
        // Fetch subjects from the API when the component mounts
        const fetchSubjects = async () => {
            try {
                const response = await axiosInstance.get(`organizations/single_organization/${user?.organizationId}`);
                setSubjects(response.data.data.subjects);
            } catch (error) {
                setSubjects([]);
                toast.error(error.response.data.message || error.response.data.error || 'Error fetching subjects');
            }
        };
        fetchSubjects();
    }, [user]);

    const resetForm = () => {
        setQuizTitle('');
        setDescription('');
        setInstructions('');
        setMaxScore('');
        setWeightage('');
        setNumQuestionsInput('');
        setNumQuestions('');
        setCurrentQuestionIndex(0);
        setQuestions([]);
        setIsReviewStep(false);
        setIsQuizDetailsStepCompleted(false);
        setEditingIndex(null);
        setSubjectId('');
        setQuestionData({
            Question: '',
            OptionA: '',
            OptionB: '',
            OptionC: '',
            OptionD: '',
            CorrectAnswer: '',
            Difficulty: '',
            Score: '',
        });
    };

    const handleChange = (e) => {
        setQuestionData({
            ...questionData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSaveQuestion = () => {
        if (
            !questionData.Question ||
            !questionData.OptionA ||
            !questionData.OptionB ||
            !questionData.OptionC ||
            !questionData.OptionD ||
            !questionData.CorrectAnswer ||
            !questionData.Difficulty ||
            !questionData.Score
        ) {
            alert('Please fill all required fields.');
            return;
        }

        if (editingIndex !== null) {
            const updatedQuestions = [...questions];
            updatedQuestions[editingIndex] = questionData;
            setQuestions(updatedQuestions);
            setEditingIndex(null);
        } else {
            setQuestions([...questions, questionData]);
            setCurrentQuestionIndex((prevIndex) => prevIndex + 1);
        }

        setQuestionData({
            Question: '',
            OptionA: '',
            OptionB: '',
            OptionC: '',
            OptionD: '',
            CorrectAnswer: '',
            Difficulty: '',
            Score: '',
        });

        if (currentQuestionIndex + 1 >= numQuestions && editingIndex === null) {
            setIsReviewStep(true);
        }
    };

     const handleEdit = (index) => {
        setEditingIndex(index);
        setQuestionData(questions[index]);
        setIsReviewStep(false);
    };

    const getSubjectsOfOrganization = async () => {
        await axiosInstance.get(`organizations/single_organization/${user?.organizationId}`).then((response) => {
            setSubjects(response.data.data.subjects);
        }).catch((err) => {
            setSubjects([]);
        })
    }

    const closeModal = () => {
        setAddSubject(false);
        getSubjectsOfOrganization();
    }

    const handleGoBack = () => {
        setIsReviewStep(false);
        setNumQuestions('');
        setCurrentQuestionIndex(0);
        setQuestions([]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const organizationId = user?.organizationId;

        try {
            const assessmentResponse = await axiosInstance.post(`assessments/add-assessment`, {
                name: quizTitle,
                organizationId: organizationId,
                subjectId,
                visibility: true,
                description,
                instructions,
                maxScore,
                weightage,
                questions: questions.map((question) => ({
                    question: question.Question,
                    options: [question.OptionA, question.OptionB, question.OptionC, question.OptionD],
                    answer: question.CorrectAnswer,
                    type: question.Difficulty,
                    score: question.Score,
                })),
            });

            if (assessmentResponse.status === 200) {
                toast.success('Assessment and questions saved successfully!');
                resetForm();
            } else {
                toast.error('Failed to save assessment info');
            }
        } catch (error) {
            toast.error(error.response.data.message || error.response.data.error || 'Error saving assessment');
        }
    };


    const downloadQuestions = () => {
        const pdf = new jsPDF();
        let yOffset = 10;

        pdf.setFontSize(16);
        pdf.text(`${quizTitle} Quiz`, 10, yOffset);
        yOffset += 10;

        pdf.setFontSize(12);
        questions.forEach((question, index) => {
            if (yOffset > 280) {
                pdf.addPage();
                yOffset = 10;
            }

            pdf.text(`Question ${index + 1}: ${question.Question}`, 10, yOffset);
            yOffset += 10;
            pdf.text(`A) ${question.OptionA}`, 15, yOffset);
            yOffset += 5;
            pdf.text(`B) ${question.OptionB}`, 15, yOffset);
            yOffset += 5;
            pdf.text(`C) ${question.OptionC}`, 15, yOffset);
            yOffset += 5;
            pdf.text(`D) ${question.OptionD}`, 15, yOffset);
            yOffset += 7;
        });

        pdf.save(`${quizTitle.replace(/\s+/g, '_')}_questions.pdf`);
    };

    return (
        <div className="w-full bg-white rounded p-4">
            <div>
                <Grid item xs={12} className='w-full md:w-[43%]'>
                    <Card style={{ display: "flex", borderLeft: "3px solid #ff5e00", padding: "10px" }}>
                        <FaInfo style={{ marginRight: "10px" }} fontSize="15px" color="#ff5e00" />
                        <p style={{ fontSize: "12px", color: "grey" }}>
                            If you don&apos;t select the subject, this assessment will only be seen on vbuilder
                        </p>
                    </Card>
                </Grid>
                <div className='flex gap-4 items-center mt-4'>
                    <h5>Select a subject (Optional)</h5>
                    {(role === "Administrator" || role === "Super Administrator") && (
                        <button className='rounded bg-[#ff5e00] flex gap-2 p-2 px-4 hover:bg-[#b35520] text-white' onClick={() => setAddSubject(true)}>
                            <FaPlus /> <span className='text-sm'>Create subject</span>
                        </button>
                    )}
                </div>
                <div className='mb-6 mt-2'>
                    {subjects?.map((subject, index) => (
                        <label className='w-52 h-12 p-4' key={index}>
                            <input type='radio' name='subject' value={subject._id} onChange={(e) => setSubjectId(e.target.value)} />{"  "}{subject.name}
                        </label>
                    ))}
                </div>
            </div>

            {/* Quiz Details Section */}
            {!isQuizDetailsStepCompleted && (
                <div>
                    <h2 className="text-lg font-semibold mb-4">Quiz Details</h2>
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-medium text-gray-900">Quiz Title:</label>
                        <input type="text" value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} className="w-full p-2 mb-4 border border-gray-300 rounded-md outline-none" placeholder="Enter the quiz title" />
                    </div>
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-medium text-gray-900">Description:</label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-2 mb-4 border border-gray-300 rounded-md outline-none" placeholder="Enter a brief description" />
                    </div>
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-medium text-gray-900">Instructions:</label>
                        <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} className="w-full p-2 mb-4 border border-gray-300 rounded-md outline-none" placeholder="Enter instructions for the quiz" />
                    </div>
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-medium text-gray-900">Max Score:</label>
                        <input type="number" min={1} value={maxScore} onChange={(e) => setMaxScore(e.target.value)} className="w-full p-2 mb-4 border border-gray-300 rounded-md outline-none" placeholder="Enter the maximum score" />
                    </div>
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-medium text-gray-900">Weightage:</label>
                        <input type="number" min={1} value={weightage} onChange={(e) => setWeightage(e.target.value)} className="w-full p-2 mb-4 border border-gray-300 rounded-md outline-none" placeholder="Enter the weightage" />
                    </div>
                    <button onClick={() => setIsQuizDetailsStepCompleted(true)} className="px-10 py-2 text-white bg-button rounded-md">Next</button>
                </div>
            )}

            {/* Number of Questions Input */}
            {isQuizDetailsStepCompleted && !numQuestions && (
                <div className="mb-4">
                    <label className="block mb-2 text-sm font-medium text-gray-900">Number of Questions:</label>
                    <input type="number" min={1} value={numQuestionsInput} onChange={(e) => setNumQuestionsInput(e.target.value)} className="w-full p-2 mb-4 border border-gray-300 rounded-md outline-none" placeholder="Enter number of questions" />
                    <button type="button" onClick={() => { if (!isNaN(numQuestionsInput) && numQuestionsInput > 0) { setNumQuestions(Number(numQuestionsInput)); } else { alert('Please enter a valid number.'); } }} className="px-10 py-2 text-white bg-button rounded-md">Next</button>
                </div>
            )}

            {/* Add Question Form */}
            {numQuestions > 0 && (currentQuestionIndex < numQuestions || editingIndex !== null) && (
                <div className="p-5 border border-gray-200">
                    <form>
                        <div className="flex gap-4 mb-4">
                            <div className="flex-1">
                                <label className="block mb-2 text-sm font-medium text-gray-900">Difficulty Level:</label>
                                <select name="Difficulty" value={questionData.Difficulty} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md outline-none">
                                    <option value="">Select difficulty</option>
                                    <option value="Easy">Easy</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Hard">Hard</option>
                                </select>
                            </div>
                            <div className="flex-1">
                                <label className="block mb-2 text-sm font-medium text-gray-900">Score:</label>
                                <input type="number" min={1} name="Score" value={questionData.Score} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md outline-none" placeholder="Enter score" />
                            </div>
                        </div>

                        <label className="block mb-2 text-sm font-medium text-gray-900">
                            Question {editingIndex !== null ? editingIndex + 1 : currentQuestionIndex + 1}:
                        </label>
                        <input type="text" name="Question" value={questionData.Question} onChange={handleChange} className="w-full p-2 mb-4 border border-gray-300 rounded-md" placeholder="Enter your question" />

                        <label className="block mb-2 text-sm font-medium text-gray-900">Options:</label>
                        <input type="text" name="OptionA" value={questionData.OptionA} onChange={handleChange} className="w-full p-2 mb-4 border border-gray-300 rounded-md" placeholder="Option 1" />
                        <input type="text" name="OptionB" value={questionData.OptionB} onChange={handleChange} className="w-full p-2 mb-4 border border-gray-300 rounded-md" placeholder="Option 2" />
                        <input type="text" name="OptionC" value={questionData.OptionC} onChange={handleChange} className="w-full p-2 mb-4 border border-gray-300 rounded-md" placeholder="Option 3" />
                        <input type="text" name="OptionD" value={questionData.OptionD} onChange={handleChange} className="w-full p-2 mb-4 border border-gray-300 rounded-md" placeholder="Option 4" />

                        <input type="text" name="CorrectAnswer" value={questionData.CorrectAnswer} onChange={handleChange} className="w-full p-2 mb-4 border border-gray-300 rounded-md" placeholder="Correct Answer" />

                        <button type="button" onClick={handleSaveQuestion} className="px-4 py-2 text-white bg-button rounded-md">
                            {editingIndex !== null ? 'Update Question' : 'Save Question'}
                        </button>
                    </form>
                </div>
            )}

            {/* Review Questions */}
            {isReviewStep && (
                <div className="p-5 border border-gray-200 rounded-lg">
                    <h2 className="mb-4 text-xl font-semibold">Review Questions</h2>
                    <p>Quiz Title: {quizTitle}</p>
                    <p>Description: {description}</p>
                    <p>Instructions: {instructions}</p>
                    <p>Max Score: {maxScore}</p>
                    <p>Weightage: {weightage}</p>
                    <div className="mb-2 p-4 border border-gray-300 rounded-md">
                        {questions.map((question, index) => (
                            <div key={index}>
                                <p><strong>Question {index + 1}:</strong> {question.Question}</p>
                                <p>Option A: {question.OptionA}</p>
                                <p>Option B: {question.OptionB}</p>
                                <p>Option C: {question.OptionC}</p>
                                <p>Option D: {question.OptionD}</p>
                                <p><strong>Correct Answer:</strong> {question.CorrectAnswer}</p>
                                <p>Difficulty: {question.Difficulty}</p>
                                <p>Score: {question.Score}</p>
                                <button type="button" onClick={() => handleEdit(index)} className="mt-2 px-4 mb-2 py-2 text-white bg-blue-500 rounded-md">Edit</button>
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <button type="button" onClick={handleSubmit} className="px-4 py-2 text-white bg-button rounded-md">Submit Quiz</button>
                        <button type="button" onClick={downloadQuestions} className="px-4 py-2 text-white bg-button rounded-md">Download Questions</button>
                        <button type="button" onClick={handleGoBack} className="px-4 py-2 text-white bg-button rounded-md">Add new Quiz</button>
                    </div>
                </div>
            )}

            {addSubject && (
                <div className="fixed inset-0 z-50 flex items-center justify-center w-full overflow-y-auto bg-black bg-opacity-50">
                    <div className="relative w-11/12 p-5 bg-white rounded-lg shadow-lg md:w-1/2 md:h-[92%]">
                        <div className="flex justify-between w-full">
                            <h2 className="pb-5 text-2xl">Add Course</h2>
                            <button className="absolute text-red-600 top-5 right-4" onClick={closeModal}>
                                <FaTimes />
                            </button>
                        </div>
                        <SubjectCreatorDialogBody closeModal={closeModal} />
                    </div>
                </div>
            )}

            <ToastContainer />
        </div>
    );
};

AddMCQQuestions.propTypes = {
  role: PropTypes.string.isRequired,
};

export default AddMCQQuestions;
