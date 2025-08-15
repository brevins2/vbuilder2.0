import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import PropTypes from 'prop-types';
import { TextField, MenuItem, Typography, List, ListItem, ListItemText, Radio, RadioGroup, FormControlLabel, FormControl, Paper, Checkbox, CircularProgress, Alert, AlertTitle, IconButton } from '@mui/material';
import RichtextEditor from './RichtextEditor';
import Cookies from 'js-cookie';
import { toast } from 'react-toastify';
import { useAuth } from '@/utils/AuthContext';
import { Card } from './ui/card';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism.css';
import { Button } from './ui/button';
import { CheckIcon } from 'lucide-react';

// Default quiz duration in seconds (2 hours)
const DEFAULT_QUIZ_DURATION = 120 * 60;

const QuizForm = ({ quiz, onSubmit, studentId, submittedIds, isRedo }) => {
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(DEFAULT_QUIZ_DURATION);
    const [isTimeValid, setIsTimeValid] = useState(true);
    const [crosswordInputs, setCrosswordInputs] = useState({});
    const [questionUploadTypes, setQuestionUploadTypes] = useState({});
    const [dragAnswers, setDragAnswers] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [studentAnswers, setStudentAnswers] = useState({});
    const [gridAnswers, setGridAnswers] = useState({});
    const crosswordRefs = useRef({});
    const [questionIdx, setQuestionIdx] = useState([]);

    const hasSubmitted = submittedIds?.includes(studentId);
    const { user } = useAuth();
    const quizKey = `quiz_${quiz.assessment_id}`;

    const handleAutoSubmit = useCallback((isTabClose = false) => {
        if (hasSubmitted) return;

        if (isTabClose) {
            toast.warn('You are leaving the page. Submitting the quiz automatically.');
        } else {
            toast.warn('Time is up! Submitting the quiz automatically.');
        }

        const answers = prepareSubmissionData();

        Cookies.remove(`${quizKey}_timeLeft`);
        Cookies.remove(`${quizKey}_answers`);
        Cookies.remove(`${quizKey}_crossword`);
        Cookies.remove(`${quizKey}_drag`);

        onSubmit(answers);
    }, [hasSubmitted, quizKey, onSubmit]);

    // Prepare submission data with the required structure
    const prepareSubmissionData = useCallback(() => {
        return quiz.questions.map((q, i) => {
            let answerValue = '';
            let scoreValue = null;

            if (q.type === 'Crosswords and Puzzles') {
                answerValue = crosswordInputs[i] || {};
            } else if (q.type === 'Drag & Drop') {
                answerValue = dragAnswers[i] || {};
            } else {
                answerValue = selectedAnswers[i];
            }

            // For file uploads, we'll send the File object directly
            if (questionUploadTypes[i] && answerValue instanceof File) {
                return {
                    question_id: q.question_id,
                    answer: answerValue, // This will be a File object
                    score: null // Score will be calculated server-side
                };
            }

            // Calculate score for other question types
            if (['Multiple Choice (MCQ)', 'True/False', 'Fill in the Blanks', 'Short Answers'].includes(q.type)) {
                if (q.answer && answerValue) {
                    if (q.type === 'Multiple Choice (MCQ)' || q.type === 'True/False') {
                        scoreValue = answerValue === q.answer ? q.score : 0;
                    }
                    else if (q.type === 'Fill in the Blanks' || q.type === 'Short Answers') {
                        scoreValue = answerValue.toString().toLowerCase() === q.answer.toString().toLowerCase() || q.answer.includes(answerValue) ? q.score : 0;
                    }
                } else {
                    scoreValue = 0;
                }
            }

            return {
                question_id: q.question_id,
                answer: answerValue,
                score: scoreValue
            };
        });
    }, [quiz.questions, selectedAnswers, crosswordInputs, dragAnswers, questionUploadTypes]);

    useEffect(() => {
        if (hasSubmitted) return;

        const handleBeforeUnload = (e) => {
            e.preventDefault();
            e.returnValue = 'You have unsaved changes. Are you sure you want to leave? Your quiz will be submitted automatically.';
            handleAutoSubmit();
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [hasSubmitted, handleAutoSubmit]);

    useEffect(() => {
        if (!isTimeValid || timeLeft <= 0 || hasSubmitted) return;

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleAutoSubmit(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isTimeValid, timeLeft, hasSubmitted, handleAutoSubmit]);

    // Timer setup logic remains the same
    useEffect(() => {
        if (hasSubmitted || timeLeft !== DEFAULT_QUIZ_DURATION) return;

        const now = new Date();
        const parseDate = (str, endOfDay = false) => {
            try {
                const d = new Date(str);
                if (isNaN(d.getTime())) return null;
                d.setHours(...(endOfDay ? [23, 59, 59, 999] : [0, 0, 0, 0]));
                return d;
            } catch (e) {
                console.error('Date parsing error:', e);
                return null;
            }
        };

        const getTimeInMinutes = str => {
            if (!str) return 0;
            const [h, m] = str.split(':').map(Number);
            return h * 60 + (m || 0);
        };

        const orgType = user?.organizationType;
        let available = false;
        let seconds = DEFAULT_QUIZ_DURATION;

        try {
            if (!quiz?.dueDate && !quiz?.endDate && !quiz?.startTime && !quiz?.endTime) {
                available = true;
            } else if (orgType === 'Corporate') {
                const start = quiz.dueDate ? parseDate(quiz.dueDate) : null;
                const end = quiz.endDate ? parseDate(quiz.endDate, true) : null;

                if (start && end && now >= start && now <= end) {
                    seconds = Math.floor((end - now) / 1000);
                    available = true;
                } else if (start && now >= start) {
                    available = true;
                }
            } else {
                const due = quiz.dueDate ? parseDate(quiz.dueDate) : null;
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const sameDay = due && today.getTime() === due.getTime();
                const pastDue = due && today > due;

                if (sameDay && quiz.startTime && quiz.endTime) {
                    const nowMins = now.getHours() * 60 + now.getMinutes();
                    const startMins = getTimeInMinutes(quiz.startTime);
                    const endMins = getTimeInMinutes(quiz.endTime);

                    if (nowMins >= startMins && nowMins <= endMins) {
                        seconds = (endMins - nowMins) * 60;
                        available = true;
                    }
                } else if (quiz.endDate) {
                    const end = parseDate(quiz.endDate, true);
                    if (end && now <= end) {
                        seconds = Math.floor((end - now) / 1000);
                        available = true;
                    }
                }

                if (!available && (sameDay || pastDue)) {
                    available = true;
                }
            }
        } catch (e) {
            console.error('Error calculating quiz availability:', e);
            setError('Error determining quiz availability. Please contact support.');
        }

        setIsTimeValid(available);

        if (available) {
            try {
                const savedTime = Cookies.get(`${quizKey}_timeLeft`);
                const savedAnswers = Cookies.get(`${quizKey}_answers`);
                const savedCrossword = Cookies.get(`${quizKey}_crossword`);
                const savedDrag = Cookies.get(`${quizKey}_drag`);

                if (savedTime) setTimeLeft(Math.min(Number(savedTime), DEFAULT_QUIZ_DURATION));
                if (savedAnswers) setSelectedAnswers(JSON.parse(savedAnswers));
                if (savedCrossword) setCrosswordInputs(JSON.parse(savedCrossword));
                if (savedDrag) setDragAnswers(JSON.parse(savedDrag));
            } catch (e) {
                console.error('Error loading saved state:', e);
                setError('Error loading your previous answers. Please refresh the page.');
            }
        }
        setLoading(false);
    }, [quiz, hasSubmitted, user, quizKey]);

    // Cookie saving effects remain the same
    useEffect(() => {
        if (!hasSubmitted && timeLeft !== null) {
            Cookies.set(`${quizKey}_timeLeft`, timeLeft.toString(), { expires: 1 });
        }
    }, [timeLeft, hasSubmitted, quizKey]);

    useEffect(() => {
        if (!hasSubmitted) {
            try {
                const answersToSave = { ...selectedAnswers };
                Object.keys(answersToSave).forEach(key => {
                    if (answersToSave[key] instanceof File ||
                        answersToSave[key] instanceof Blob ||
                        (typeof answersToSave[key] === 'object' && answersToSave[key] !== null)) {
                        delete answersToSave[key];
                    }
                });
                Cookies.set(`${quizKey}_answers`, JSON.stringify(answersToSave), { expires: 1 });
            } catch (e) {
                console.error('Error saving answers:', e);
            }
        }
    }, [selectedAnswers, hasSubmitted, quizKey]);

    useEffect(() => {
        if (!hasSubmitted && Object.keys(crosswordInputs).length > 0) {
            try {
                Cookies.set(`${quizKey}_crossword`, JSON.stringify(crosswordInputs), { expires: 1 });
            } catch (e) {
                console.error('Error saving crossword:', e);
            }
        }
    }, [crosswordInputs, hasSubmitted, quizKey]);

    useEffect(() => {
        if (!hasSubmitted && Object.keys(dragAnswers).length > 0) {
            try {
                Cookies.set(`${quizKey}_drag`, JSON.stringify(dragAnswers), { expires: 1 });
            } catch (e) {
                console.error('Error saving drag answers:', e);
            }
        }
    }, [dragAnswers, hasSubmitted, quizKey]);

    const handleOptionChange = useCallback((index, value) => {
        setSelectedAnswers(prev => ({ ...prev, [index]: value }));
    }, []);

    const handleMatchingChange = useCallback((index, left, value) => {
        setSelectedAnswers(prev => ({
            ...prev,
            [index]: { ...prev[index], [left]: value },
        }));
    }, []);

    const handleCrosswordChange = useCallback((index, wordKey, value, charIndex) => {
        setCrosswordInputs(prev => {
            const newInputs = {
                ...prev,
                [index]: {
                    ...prev[index],
                    [wordKey]: value.toUpperCase()
                }
            };

            if (value.length === 1 && charIndex < crosswordRefs.current[index]?.[wordKey]?.length - 1) {
                const nextInput = crosswordRefs.current[index][`${wordKey}_${charIndex + 1}`];
                if (nextInput) {
                    setTimeout(() => nextInput.focus(), 0);
                }
            }
            return newInputs;
        });
    }, []);

    const handleSubmit = useCallback((e) => {
        e?.preventDefault();
        if (hasSubmitted) {
            toast.success('You have already submitted this quiz.');
            return;
        }

        try {
            const answers = prepareSubmissionData();

            Cookies.remove(`${quizKey}_timeLeft`);
            Cookies.remove(`${quizKey}_answers`);
            Cookies.remove(`${quizKey}_crossword`);
            Cookies.remove(`${quizKey}_drag`);

            onSubmit(answers);
        } catch (e) {
            console.error('Error submitting quiz:', e);
            toast.error('Failed to submit quiz. Please try again.');
        }
    }, [prepareSubmissionData, hasSubmitted, quizKey, onSubmit]);

    const formatTime = useCallback((seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }, []);

    const timePercentage = useMemo(() => {
        return (timeLeft / DEFAULT_QUIZ_DURATION) * 100;
    }, [timeLeft]);

    const renderCrosswordGrid = useCallback((question, index) => {
        // Parse the answer object to get word structure
        let answerObj = {};
        try {
            answerObj = JSON.parse(question.answer);
        } catch (e) {
            const wordPairs = question.answer.split(',').map(pair => pair.trim().split(':'));
            wordPairs.forEach(([number, word]) => {
                if (number && word) {
                    answerObj[number] = word.trim();
                }
            });
        }

        // Get clues from options
        const clues = question.options?.[0] || {};

        // Extract words and directions
        const words = Object.entries(answerObj).map(([number, word]) => ({
            number,
            word: word.toString().toUpperCase(),
            direction: number % 2 === 1 ? 'across' : 'down',
            length: word.length
        }));

        // Fixed 15x15 grid size
        const gridSize = 15;

        // Create empty grid
        const emptyGrid = Array(gridSize).fill().map(() =>
            Array(gridSize).fill({ isBlack: true })
        );

        // Position words in the grid
        let gridData = JSON.parse(JSON.stringify(emptyGrid));
        words.forEach(({ word, number, direction }, wordIndex) => {
            const row = direction === 'across' ? wordIndex * 2 + 1 : 1;
            const col = direction === 'across' ? 1 : wordIndex * 2 + 1;

            for (let i = 0; i < word.length; i++) {
                const r = direction === 'across' ? row : row + i;
                const c = direction === 'across' ? col + i : col;

                if (r < gridSize && c < gridSize) {
                    gridData[r][c] = {
                        number: i === 0 ? number : '',
                        isWord: true,
                        isBlack: false,
                        direction,
                        wordNumber: number,
                        letterIndex: i
                    };
                }
            }
        });

        // Handle answer input changes
        const handleAnswerChange = (number, value) => {
            // Only allow letters and convert to uppercase
            const filteredValue = value.replace(/[^a-zA-Z]/g, '').toUpperCase();
            setStudentAnswers(prev => ({
                ...prev,
                [number]: filteredValue
            }));
        };

        // Pass answer to grid
        const passAnswerToGrid = (number) => {
            const answer = studentAnswers[number] || '';
            const word = answerObj[number] || '';
            const direction = number % 2 === 1 ? 'across' : 'down';

            if (answer.length !== word.length) {
                alert(`Answer should be ${word.length} letters long`);
                return;
            }

            // Format the answer with direction prefix
            const formattedAnswer = `${direction.charAt(0).toUpperCase() + direction.slice(1)}-${answer}`;

            setGridAnswers(prev => ({
                ...prev,
                [number]: formattedAnswer
            }));
        };

        return (
            <div className="space-y-6">
                <Typography variant="body1" className="mb-4">
                    {question.instructions || 'Fill in the crossword puzzle below.'}
                </Typography>

                <div className="flex flex-col md:flex-row gap-8">
                    {/* Crossword Grid - Fixed width */}
                    <div className="bg-white p-4 rounded-lg shadow-md flex-shrink-0" style={{ maxWidth: '600px' }}>
                        <div className="inline-grid gap-0 border-2 border-gray-800"
                            style={{
                                gridTemplateColumns: `repeat(${gridSize}, minmax(30px, 1fr))`,
                                width: '450px'
                            }}>
                            {gridData.map((row, rowIndex) =>
                                row.map((cell, colIndex) => {
                                    const isBlack = cell.isBlack;
                                    const isWord = cell.isWord;
                                    const cellNumber = cell.number || '';
                                    const answer = gridAnswers[cell.wordNumber] || '';
                                    // Extract just the letter part (after the direction prefix)
                                    const letter = answer.split('-')[1]?.[cell.letterIndex] || '';

                                    return (
                                        <div
                                            key={`cell-${rowIndex}-${colIndex}`}
                                            className={`aspect-square border border-gray-600 relative ${isBlack ? 'bg-gray-800' :
                                                isWord ? 'bg-white' : 'bg-gray-100'
                                                }`}
                                        >
                                            {!isBlack && (
                                                <>
                                                    {cellNumber && (
                                                        <div className="absolute top-0 left-0 text-xs p-1 text-gray-600">
                                                            {cellNumber}
                                                        </div>
                                                    )}
                                                    {isWord && (
                                                        <div className="flex items-center justify-center h-full">
                                                            <span className="text-xl font-bold">
                                                                {letter}
                                                            </span>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Answer Input Section */}
                    <div className="flex-1 min-w-[300px] space-y-6">
                        <div>
                            <Typography variant="h6" className="mb-4">Enter Your Answers</Typography>

                            <div className="space-y-4">
                                <div>
                                    <Typography variant="subtitle1" className="font-medium mb-2">Across</Typography>
                                    <div className="space-y-3">
                                        {words.filter(w => w.direction === 'across').map(({ number, length }) => (
                                            <div key={`across-input-${number}`} className="flex items-center gap-3">
                                                <span className="font-medium w-6">{number}.</span>
                                                <TextField
                                                    value={studentAnswers[number] || ''}
                                                    onChange={(e) => handleAnswerChange(number, e.target.value)}
                                                    inputProps={{
                                                        maxLength: length,
                                                        style: { textTransform: 'uppercase' }
                                                    }}
                                                    size="small"
                                                    className="flex-1"
                                                    placeholder={`${length} letters`}
                                                />
                                                <IconButton
                                                    color="primary"
                                                    onClick={() => passAnswerToGrid(number)}
                                                    disabled={!studentAnswers[number] || studentAnswers[number].length !== length}
                                                >
                                                    <CheckIcon />
                                                </IconButton>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <Typography variant="subtitle1" className="font-medium mb-2">Down</Typography>
                                    <div className="space-y-3">
                                        {words.filter(w => w.direction === 'down').map(({ number, length }) => (
                                            <div key={`down-input-${number}`} className="flex items-center gap-3">
                                                <span className="font-medium w-6">{number}.</span>
                                                <TextField
                                                    value={studentAnswers[number] || ''}
                                                    onChange={(e) => handleAnswerChange(number, e.target.value)}
                                                    inputProps={{
                                                        maxLength: length,
                                                        style: { textTransform: 'uppercase' }
                                                    }}
                                                    size="small"
                                                    className="flex-1"
                                                    placeholder={`${length} letters`}
                                                />
                                                <IconButton
                                                    color="primary"
                                                    onClick={() => passAnswerToGrid(number)}
                                                    disabled={!studentAnswers[number] || studentAnswers[number].length !== length}
                                                >
                                                    <CheckIcon />
                                                </IconButton>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Submitted Answers Section */}
                        {Object.keys(gridAnswers).length > 0 && (
                            <div>
                                <Typography variant="h6" className="mb-2">Your Answers</Typography>
                                <div className="bg-gray-100 p-4 rounded-md">
                                    {Object.entries(gridAnswers).map(([number, answer]) => (
                                        <div key={`submitted-answer-${number}`} className="mb-2">
                                            <span className="font-medium">{number}:</span> {answer}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Clues Section */}
                        <div>
                            <Typography variant="h6" className="mb-2">Clues</Typography>
                            <div className="grid grid-cols-1 gap-4">
                                <div>
                                    <Typography variant="subtitle1">Across</Typography>
                                    <ul className="list-disc pl-5">
                                        {words.filter(w => w.direction === 'across').map(({ number, length }) => (
                                            <li key={`across-clue-${number}`} className="mb-2">
                                                <span className="font-medium">{number}.</span> {clues[number] || `Clue for ${number}`}
                                                <span className="text-xs text-gray-500 ml-2">({length} letters)</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div>
                                    <Typography variant="subtitle1">Down</Typography>
                                    <ul className="list-disc pl-5">
                                        {words.filter(w => w.direction === 'down').map(({ number, length }) => (
                                            <li key={`down-clue-${number}`} className="mb-2">
                                                <span className="font-medium">{number}.</span> {clues[number] || `Clue for ${number}`}
                                                <span className="text-xs text-gray-500 ml-2">({length} letters)</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }, [studentAnswers, gridAnswers]);

    const onDragEnds = useCallback((result, questionIndex) => {
        if (!result.destination) return;

        const { source, destination } = result;
        const question = quiz.questions[questionIndex];

        setDragAnswers(prev => {
            const currentAnswers = { ...(prev[questionIndex] || {}) };

            // Initialize arrays if they don't exist
            if (!currentAnswers.left) currentAnswers.left = [...question.options[0]];
            if (!currentAnswers.right) currentAnswers.right = [...question.options[1]];

            // Get the source array
            const sourceArray = source.droppableId === 'left'
                ? currentAnswers.left
                : currentAnswers.right;

            // Get the destination array
            const destArray = destination.droppableId === 'left'
                ? currentAnswers.left
                : currentAnswers.right;

            // Remove from source
            const [removed] = sourceArray.splice(source.index, 1);

            // Insert into destination
            destArray.splice(destination.index, 0, removed);

            return {
                ...prev,
                [questionIndex]: currentAnswers
            };
        });
    }, [quiz.questions]);

    const renderDragDrop = useCallback((question, index) => {
        // Extract the matching pairs from the question options
        const pairs = question.options?.[0] || {};
        const leftItems = Object.keys(pairs);
        const rightItems = Object.values(pairs);

        // Initialize or use existing dragAnswers state
        const currentAnswers = dragAnswers[index] || {
            left: leftItems,
            right: rightItems,
            matches: {}  // This will store the left-to-right matches
        };

        const getItemId = (item) => {
            return String(item).replace(/\s+/g, '_');
        };

        const renderItemContent = (item) => {
            return item;
        };

        const onDragEnd = (result) => {
            const { source, destination } = result;

            // If dropped outside a droppable area
            if (!destination) return;

            // If dropped in the same place
            if (source.droppableId === destination.droppableId &&
                source.index === destination.index) {
                return;
            }

            // If coming from left and going to right
            if (source.droppableId === 'left' && destination.droppableId === 'right') {
                const leftItem = currentAnswers.left[source.index];
                const rightItem = currentAnswers.right[destination.index];

                // Update the matches
                const newMatches = {
                    ...currentAnswers.matches,
                    [leftItem]: rightItem
                };

                // Update the state
                setDragAnswers(prev => ({
                    ...prev,
                    [index]: {
                        ...currentAnswers,
                        matches: newMatches
                    }
                }));
            }
        };

        return (
            <DragDropContext onDragEnd={onDragEnd}>
                <div className="space-y-6">
                    <Typography variant="body1" className="mb-4">
                        {question.instructions || 'Drag items from the left to match with items on the right.'}
                    </Typography>

                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Left side - draggable items */}
                        <Droppable droppableId="left">
                            {(provided) => (
                                <Paper
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className="p-4 flex-1 min-h-[200px] bg-gray-50 rounded-lg"
                                >
                                    <Typography variant="subtitle1" className="mb-2">Terms</Typography>
                                    {currentAnswers.left.map((item, i) => (
                                        <Draggable
                                            key={`left_${getItemId(item)}`}
                                            draggableId={`left_${getItemId(item)}`}
                                            index={i}
                                        >
                                            {(provided) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    {...provided.dragHandleProps}
                                                    className={`p-3 mb-2 bg-white rounded shadow-sm cursor-move hover:bg-gray-100 transition ${currentAnswers.matches[item] ? 'opacity-50' : ''
                                                        }`}
                                                >
                                                    {renderItemContent(item)}
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </Paper>
                            )}
                        </Droppable>

                        {/* Right side - drop targets */}
                        <Droppable droppableId="right">
                            {(provided) => (
                                <Paper
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className="p-4 flex-1 min-h-[200px] bg-gray-50 rounded-lg"
                                >
                                    <Typography variant="subtitle1" className="mb-2">Definitions</Typography>
                                    {currentAnswers.right.map((item, i) => {
                                        // Find if this item has been matched with a left item
                                        const matchedLeftItem = Object.entries(currentAnswers.matches || {}).find(
                                            ([, right]) => right === item
                                        )?.[0];

                                        return (
                                            <Draggable
                                                key={`right_${getItemId(item)}`}
                                                draggableId={`right_${getItemId(item)}`}
                                                index={i}
                                                isDragDisabled={true}
                                            >
                                                {(provided) => (
                                                    <div
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        className={`p-3 mb-2 rounded shadow-sm transition ${matchedLeftItem ? 'bg-blue-100' : 'bg-white'
                                                            }`}
                                                    >
                                                        {renderItemContent(item)}
                                                    </div>
                                                )}
                                            </Draggable>
                                        );
                                    })}
                                    {provided.placeholder}
                                </Paper>
                            )}
                        </Droppable>
                    </div>
                </div>
            </DragDropContext>
        );
    }, [dragAnswers, setDragAnswers]);

    const handleTypeSubmission = useCallback((index, state) => {
        setQuestionUploadTypes(prev => {
            const newState = { ...prev, [index]: state };
            // Also clear the answer when switching modes to avoid confusion
            if (state !== prev[index]) {
                setSelectedAnswers(prevAnswers => {
                    const newAnswers = { ...prevAnswers };
                    delete newAnswers[index];
                    return newAnswers;
                });
            }
            return newState;
        });
    }, []);

    const renderQuestion = useCallback((q, index) => {
        const { type, options } = q;
        const answer = selectedAnswers[index];

        switch (type) {
            case 'Multiple Choice (MCQ)':
                return (
                    <FormControl component="fieldset">
                        <RadioGroup value={answer || ''} onChange={(e) => handleOptionChange(index, e.target.value)}>
                            {options?.map((opt, i) => (
                                <FormControlLabel key={i} value={opt} control={<Radio />} label={opt} className="mb-2" />
                            ))}
                        </RadioGroup>
                    </FormControl>
                );
            case 'True/False':
                return (
                    <FormControl component="fieldset">
                        <RadioGroup value={answer || ''} onChange={(e) => handleOptionChange(index, e.target.value)}>
                            <FormControlLabel value='A True' control={<Radio />} label='A True' className="mb-2" />
                            <FormControlLabel value='B False' control={<Radio />} label='B False' className="mb-2" />
                        </RadioGroup>
                    </FormControl>
                );

            case 'Image-Based Questions':
                return (
                    <>
                        <div className="space-y-2 flex flex-col">
                            <img src={options[0]} alt='picture-question' className='w-full h-24 object-cover' />
                            <span className='text-lg font-semibold'>{options[1]}</span>
                        </div>

                        <RichtextEditor
                            initialValue={answer || ''}
                            onEditorChange={(content) => handleOptionChange(index, content)}
                        />
                    </>
                );

            case 'Crosswords':
            case 'Crosswords and Puzzles':
                return renderCrosswordGrid(q, index);

            case 'Drag & Drop':
                return renderDragDrop(q, index)

            case 'Matching Pairs':
                return (
                    <div className="space-y-4">
                        <Typography variant="body2" color="textSecondary">
                            {q.instructions || 'Match the items on the left with the correct items on the right.'}
                        </Typography>
                        {options[0].map((leftItem, i) => {
                            const leftValue = typeof leftItem === 'object' ? leftItem.label : leftItem;
                            return (
                                <div key={i} className="grid grid-cols-1 md:grid-cols-2 items-center space-x-4 mb-2">
                                    <Typography>{leftValue}</Typography>
                                    <TextField select value={answer?.[leftValue] || ''} onChange={(e) => handleMatchingChange(index, leftValue, e.target.value)} style={{ minWidth: '200px' }}>
                                        <MenuItem value="">Select an option</MenuItem>
                                        {options[1].map((rightItem, j) => {
                                            const rightValue = typeof rightItem === 'object' ? rightItem.label : rightItem;
                                            return (
                                                <MenuItem key={j} value={rightValue}>{rightValue}</MenuItem>
                                            );
                                        })}
                                    </TextField>
                                </div>
                            );
                        })}
                    </div>
                );

            case 'Short Answers':
            case 'Creative Writing':
            case 'Reflective Journals':
            case 'Cultural Analysis':
            case 'Public Speaking':
            case 'Scenario-Based Assignment':
                return (
                    <div className="space-y-4">
                        <TextField
                            variant="outlined"
                            placeholder="Enter your answer"
                            value={answer || ''}
                            onChange={(e) => handleOptionChange(index, e.target.value)}
                            fullWidth
                            multiline
                            rows={4}
                        />
                        {q.maxWords && (
                            <Typography variant="caption" color="textSecondary">
                                Word limit: {q.maxWords} words
                            </Typography>
                        )}
                    </div>
                );

            case 'VR Assignments':
            case 'Virtual Field Trips':
                return (
                    <div className="space-y-4">
                        <div className="my-4">
                            <RichtextEditor
                                initialValue={answer || ''}
                                onEditorChange={(content) => handleOptionChange(index, content)}
                            />
                        </div>
                        {q.suggestedLength && (
                            <Typography variant="caption" color="textSecondary">
                                Suggested length: {q.suggestedLength}
                            </Typography>
                        )}
                    </div>
                );

            case 'Video Response':
            case 'Audio Recordings':
                return (
                    <div className="space-y-4">
                        {q.options && q.type === 'Video Response' && (
                            <video controls width="100%" height="315" className="rounded-lg shadow-md">
                                <source src={q.options[0]} type="video/mp4" />
                                <track kind="captions" srcLang="en" label="English" default />
                                Your browser does not support the video tag.
                            </video>
                        )}

                        {q.options && q.type === 'Audio Recordings' && (
                            <div className="mt-4">
                                <audio controls className="w-full">
                                    <source src={q.options[0]} type="audio/mpeg" />
                                    <source src={q.options[0]} type="audio/ogg" />
                                    <track kind="captions" srcLang="en" label="English" default />
                                    Your browser does not support the audio element.
                                </audio>
                            </div>
                        )}

                        <div className="my-4">
                            <RichtextEditor
                                initialValue={answer || ''}
                                onEditorChange={(content) => handleOptionChange(index, content)}
                            />
                        </div>
                    </div>
                );

            case 'Coding':
                return (
                    <div className="editor-container border-2 rounded border-[#7a549ac5]">
                        <Editor
                            value={selectedAnswers[index] || ''}
                            onValueChange={(code) => handleOptionChange(index, code)}
                            highlight={(code) => highlight(code, languages.js)}
                            padding={10}
                            style={{
                                fontFamily: '"Fira Code", monospace',
                                fontSize: 14,
                                backgroundColor: '#f5f5f5',
                                minHeight: '200px',
                            }}
                        />
                    </div>
                );


            case 'Project-Based':
            case 'Peer Review':
            case 'Interactive Simulations':
            case 'Group Assignments':
            case 'Role Play':
            case 'Interactive Diagrams':
            case 'Interactive Games':
            case 'Essay Questions':
            case 'Annotated Texts':
            case 'Case Studies':
            case 'Debates':
            case 'Mind Maps':
            case 'Data Analysis':
            case 'Presentations':
            case 'Translation Assignments':
            case 'Survey-Based':
            case 'Interview Assignments':
            case 'Lab Reports':
                return (
                    <div className="space-y-4">
                        <Typography variant="body2" color="textSecondary">
                            {q.instructions || 'Choose either to write answer in text editor provided or upload your file submission below.'}
                        </Typography>

                        <div className="flex items-center gap-4 mb-4">
                            <ToggleSwitch
                                checked={!!questionUploadTypes[index]}
                                onChange={(isChecked) => handleTypeSubmission(index, isChecked)}
                                label="Answer with file upload"
                            />
                            <span className={`text-sm font-medium ${questionUploadTypes[index] ? 'text-purple-600' : 'text-gray-600'}`}>
                                {questionUploadTypes[index] ? 'File upload selected' : 'Text editor selected'}
                            </span>
                        </div>

                        {questionUploadTypes[index] ? (
                            <div className="space-y-2">
                                <input
                                    type="file"
                                    key={`file-input-${index}-${questionUploadTypes[index]}`} // Add key to force re-render
                                    onChange={(e) => handleOptionChange(index, e.target.files?.[0])}
                                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                                />
                                {answer && (
                                    <div className="text-sm text-gray-600 mt-2">
                                        Selected file: <span className="font-medium">{answer.name}</span>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="my-4">
                                <RichtextEditor
                                    initialValue={answer || ''}
                                    onEditorChange={(content) => handleOptionChange(index, content)}
                                />
                            </div>
                        )}
                    </div>
                );

            default:
                return (
                    <TextField
                        variant="outlined"
                        placeholder="Enter your answer"
                        value={answer || ''}
                        onChange={(e) => handleOptionChange(index, e.target.value)}
                        fullWidth
                    />
                );
        }
    }, [selectedAnswers, handleOptionChange, renderCrosswordGrid, renderDragDrop]);

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center">
                <CircularProgress />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4">
                <Alert severity="error">
                    <AlertTitle>Error</AlertTitle>
                    {error}
                </Alert>
            </div>
        );
    }

    if (!quiz?.questions) {
        return (
            <div className="h-screen flex items-center justify-center">
                <Alert severity="warning">
                    No questions found in this quiz.
                </Alert>
            </div>
        );
    }

    if (!isTimeValid && !hasSubmitted && user.role === "Student") {
        return (
            <div className='p-4'>
                <Alert severity="info">
                    <AlertTitle>Quiz Not Available</AlertTitle>
                    This assessment is not yet available. Please check back later.
                    {quiz?.dueDate && (
                        <div className="mt-2">
                            Available from: <strong>{quiz.dueDate}</strong>
                        </div>
                    )}
                </Alert>
            </div>
        );
    }

    if (user.role !== 'Student') {
        return (
            <div className='p-4'>
                <Alert severity="error">
                    <AlertTitle>Access Denied</AlertTitle>
                    You are not authorized to view this page. Please return to your dashboard.
                </Alert>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6 pb-20">
            <div className="mb-4 fixed top-[7rem] right-5 bg-[#7b549a] text-white p-3 rounded-lg shadow-md z-50 flex items-center gap-4">
                <div className="w-9 h-9 flex items-center justify-center bg-white/20 rounded-full">
                    <span className="text-[12px] font-bold">{Math.floor(timePercentage)}%</span>
                </div>
                <Typography variant="body1" component="div">
                    Time Left: <b>{formatTime(timeLeft)}</b>
                </Typography>
            </div>

            <Card className="p-6 mb-6 shadow-md">
                <Typography variant="h5" className="font-bold text-gray-800 mb-4">Files/Resources</Typography>
                {quiz?.resources?.length > 0 ? (
                    <List className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                        {quiz.resources.map((resource, index) => {
                            const fileExtension = resource.url?.split('.').pop()?.toLowerCase();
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
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = 'https://via.placeholder.com/300x200?text=Image+Not+Available';
                                            }}
                                        />
                                    ) : isDocument ? (
                                        <embed
                                            src={resource.url}
                                            type={`application/${fileExtension === 'txt' ? 'text/plain' :
                                                fileExtension === 'doc' || fileExtension === 'docx' ? 'msword' :
                                                    fileExtension === 'ppt' || fileExtension === 'pptx' ? 'vnd.ms-powerpoint' :
                                                        'pdf'
                                                }`}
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

            {quiz.questions.map((q, i) => (
                <div key={i} className="p-6 border rounded-md bg-white shadow-md space-y-4">
                    <div className="flex justify-between items-start">
                        <div>
                            <Typography variant="h6" className="font-semibold">
                                {i + 1}. {q.question}
                            </Typography>
                            {q.type && (
                                <Typography variant="body2" color="textSecondary" className="mt-1">
                                    {q.type}
                                </Typography>
                            )}
                        </div>
                        {q.score && (
                            <Typography variant="subtitle2" color="primary">
                                ({q.score} points)
                            </Typography>
                        )}
                    </div>

                    {renderQuestion(q, i)}
                </div>
            ))}

            <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 shadow-lg flex justify-end z-50">
                <Button type="submit" size="large" disabled={hasSubmitted && !isRedo} sx={{ minWidth: '200px' }} className="text-white bg-purple-800 p-2 px-4 rounded-lg hover:bg-purple-700 transition-colors">
                    {hasSubmitted
                        ? (isRedo ? 'Submit Quiz' : 'Already Submitted')
                        : 'Submit Quiz'}
                </Button>
            </div>
        </form>
    );
};

QuizForm.propTypes = {
    quiz: PropTypes.shape({
        assessment_id: PropTypes.string.isRequired,
        questions: PropTypes.arrayOf(
            PropTypes.shape({
                question_id: PropTypes.string.isRequired,
                type: PropTypes.string.isRequired,
                question: PropTypes.string.isRequired,
                answer: PropTypes.any,
                options: PropTypes.array,
                instructions: PropTypes.string,
                score: PropTypes.number,
                maxWords: PropTypes.number,
                suggestedLength: PropTypes.string,
                expectedOutcome: PropTypes.string
            })
        ).isRequired,
        resources: PropTypes.arrayOf(
            PropTypes.shape({
                name: PropTypes.string.isRequired,
                url: PropTypes.string.isRequired
            })
        ),
        dueDate: PropTypes.string,
        endDate: PropTypes.string,
        startTime: PropTypes.string,
        endTime: PropTypes.string
    }).isRequired,
    onSubmit: PropTypes.func.isRequired,
    studentId: PropTypes.string.isRequired,
    submittedIds: PropTypes.arrayOf(PropTypes.string).isRequired,
    isRedo: PropTypes.bool
};

const ToggleSwitch = ({ checked, onChange, label }) => {
    return (
        <label className="flex items-center cursor-pointer">
            <div className="relative">
                <input
                    type="checkbox"
                    className="sr-only"
                    checked={checked}
                    onChange={(e) => onChange(e.target.checked)}
                />
                <div className={`block w-14 h-8 rounded-full transition-colors ${checked ? 'bg-purple-600' : 'bg-gray-400'}`}></div>
                <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${checked ? 'transform translate-x-6' : ''}`}></div>
            </div>
            <div className="ml-3 text-gray-700 font-medium">
                {label}
            </div>
        </label>
    );
};

ToggleSwitch.propTypes = {
    checked: PropTypes.bool.isRequired,
    onChange: PropTypes.func.isRequired,
    label: PropTypes.string
};

export default QuizForm;