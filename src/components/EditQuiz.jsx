import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Footer from './Footer';
import { Button, Card, FormControl, MenuItem, Select, TextField, Typography, Grid, Box, Chip, CircularProgress, Alert, Snackbar, FormControlLabel, Checkbox, IconButton, Divider, InputLabel, List, ListItem, ListItemText } from '@mui/material';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../utils/AuthContext';
import { AiOutlineRobot, AiOutlineSave, AiOutlineEdit, AiOutlineDelete, AiOutlineNumber } from 'react-icons/ai';
import { questionTemplates } from './questions/manualcomponents/questionTemplate';
import { exampleQuestions } from './questions/aicomponents/ExampleQuestions';
import { toast } from 'sonner';
import { ToastContainer } from 'react-toastify';

const api_key = import.meta.env.VITE_OPENAI_KEY;

const EditQuestions = () => {
  const { quizId, USER_ID } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  // State declarations
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [questionData, setQuestionData] = useState({
    type: '',
    question: '',
    score: '',
    options: [],
    answer: ''
  });
  const [editingIndex, setEditingIndex] = useState(null);
  const [assessmentData, setAssessmentData] = useState({
    name: '',
    description: '',
    type: '',
    dueDate: '',
    endDate: '',
    maxScore: '',
    instructions: '',
    weightage: '',
    author: USER_ID,
    startTime: '',
    endTime: '',
    allowRedo: false
  });
  const [language, setLanguage] = useState("English");
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiError, setAiError] = useState(null);
  const [aiSuccess, setAiSuccess] = useState(false);
  const [aiQuestionTypes, setAiQuestionTypes] = useState({});
  const [selectedType, setSelectedType] = useState('');
  const [selectedTypeCount, setSelectedTypeCount] = useState(1);
  const [validationSuccess, setValidationSuccess] = useState(false);

  // Fetch quiz data on component mount
  useEffect(() => {
    const fetchQuizData = async () => {
      try {
        const response = await axiosInstance.get(`assessments/questions/${quizId}`);
        const quizData = response.data.data;

        // Transform received questions to match our structure
        const transformedQuestions = quizData.questions.map(transformQuestionToUIFormat);

        setQuestions(transformedQuestions);

        setAssessmentData({
          name: quizData.assessment.name,
          description: quizData.assessment.description,
          type: quizData.assessment.type,
          dueDate: quizData.assessment.dueDate,
          maxScore: quizData.assessment.maxScore,
          instructions: quizData.assessment.instructions,
          author: USER_ID,
          weightage: quizData.assessment.weightage,
          endDate: quizData?.assessment.endDate,
          startTime: quizData.assessment.startTime,
          endTime: quizData.assessment.endTime,
          allowRedo: quizData.assessment.allowRedo,
          resources: quizData.assessment.resources || [],
        });
      } catch (error) {
        setAssessmentData({
          name: '',
          description: '',
          type: '',
          dueDate: '',
          endDate: '',
          maxScore: '',
          instructions: '',
          weightage: '',
          author: USER_ID,
          startTime: '',
          endTime: '',
          allowRedo: false
        })
      }
    };

    fetchQuizData();
  }, [quizId, USER_ID]);

  // Helper function to transform question from API to UI format
  const transformQuestionToUIFormat = (q) => {
    const baseQuestion = {
      type: q.type,
      question: q.question,
      score: q.score,
      answer: q.answer
    };

    switch (q.type) {
      case "Multiple Choice (MCQ)":
        return {
          ...baseQuestion,
          options: q.options ? q.options.map(opt => opt.replace(/^[A-Z]\)\s*/, '')) : ["", "", "", ""]
        };
      case "True/False":
        return {
          ...baseQuestion,
          options: ["True", "False"]
        };
      case "Fill in the Blanks":
        return baseQuestion;
      case "Matching Pairs":
        return {
          ...baseQuestion,
          options: [
            q.options?.[0] || [],
            q.options?.[1] || []
          ]
        };
      case "Image-Based Questions":
      case "Image-Bassed Questions":
        return {
          ...baseQuestion,
          options: [
            q.options?.[0] || "",
            q.options?.[1] || ""
          ]
        };
      // Add cases for other question types as needed
      default:
        return baseQuestion;
    }
  };

  // Helper function to transform question to API format
  const transformQuestionToAPIFormat = (q) => {
    const baseQuestion = {
      question: q.question,
      type: q.type,
      score: q.score,
      answer: q.answer
    };

    switch (q.type) {
      case "Multiple Choice (MCQ)":
        return {
          ...baseQuestion,
          options: q.options.map((opt, i) => `${String.fromCharCode(65 + i)}) ${opt}`)
        };
      case "True/False":
        return {
          ...baseQuestion,
          options: ["A. True", "B. False"]
        };
      case "Fill in the Blanks":
        return baseQuestion;
      case "Image-Based Questions":
      case "Image-Bassed Questions":
      case "Crosswords and Puzzles":
      case "Peer Review":
      case "Project-Based":
      case "Matching Pairs":
      case "Drag & Drop":
      case "Video Response":
      case "Audio Recordings":
      case "Role Play":
      case "VR Assignments":
      case "Annotated Texts":
      case "Debates":
      case "Mind Maps":
      case "Data Analysis":
      case "Interactive Diagrams":
      case "Presentations":
      case "Translation Assignments":
      case "Survey-Based":
      case "Virtual Field Trips":
      case "Interview Assignments":
      case "Lab Reports":
      case "Interactive Games":
      case "Timeline Assignments":
        return {
          ...baseQuestion,
          options: q.options
        };
      default:
        return baseQuestion;
    }
  };

  // Question data handlers
  const handleQuestionChange = (field, value) => {
    setQuestionData(prev => ({ ...prev, [field]: value }));
  };

  const handleArrayFieldChange = (field, arrayIndex, value) => {
    setQuestionData(prev => {
      const updatedArray = [...(prev[field] || [])];
      updatedArray[arrayIndex] = value;
      return { ...prev, [field]: updatedArray };
    });
  };

  const handleObjectFieldChange = (field, key, value) => {
    setQuestionData(prev => {
      const updatedObject = { ...(prev[field] || {}) };
      updatedObject[key] = value;
      return { ...prev, [field]: updatedObject };
    });
  };

  const handleAssessmentChange = (e) => {
    const { name, value, type, checked } = e.target;
    setAssessmentData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Question management functions
  const handleSaveQuestion = () => {
    if (!validateQuestion(questionData)) return;

    setQuestions(prev => {
      const updatedQuestions = [...prev];
      if (editingIndex !== null) {
        updatedQuestions[editingIndex] = questionData;
      } else {
        updatedQuestions.push(questionData);
      }
      return updatedQuestions;
    });

    resetQuestionForm();
  };

  const validateQuestion = (question) => {
    if (!question.question || !question.score) {
      toast.warning("Please fill out question text and score before saving.");
      return false;
    }

    let isValid = true;
    let errorMessage = "";

    switch (question.type) {
      case "Multiple Choice (MCQ)":
        if (question.options.some(opt => !opt.trim())) {
          isValid = false;
          errorMessage = "Please fill out all options.";
        }
        if (!question.answer) {
          isValid = false;
          errorMessage = "Please select the correct answer.";
        }
        break;
      case "Fill in the Blanks":
        if (!question.answer) {
          isValid = false;
          errorMessage = "Please provide an answer.";
        }
        break;
      case "True/False":
        if (!question.answer) {
          isValid = false;
          errorMessage = "Please select True or False.";
        }
        break;
      case "Matching Pairs":
        if (!question.options?.[0]?.length || !question.options?.[1]?.length) {
          isValid = false;
          errorMessage = "Please provide both prompts and matches.";
        }
        if (!question.answer) {
          isValid = false;
          errorMessage = "Please provide matching pairs.";
        }
        break;
    }

    if (!isValid) {
      toast.error(errorMessage);
      return false;
    }

    return true;
  };

  const resetQuestionForm = () => {
    setQuestionData({
      type: '',
      question: '',
      score: '',
      options: [],
      answer: ''
    });
    setEditingIndex(null);
  };

  const handleEdit = (index) => {
    setEditingIndex(index);
    setQuestionData(questions[index]);
  };

  const handleDeleteQuestion = (index) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      setQuestions(prev => {
        const updatedQuestions = [...prev];
        updatedQuestions.splice(index, 1);
        return updatedQuestions;
      });

      if (editingIndex === index) {
        resetQuestionForm();
      }
    }
  };

  const handleQuestionTypeChange = (type) => {
    if (type === '') {
      resetQuestionForm();
    } else {
      setQuestionData(questionTemplates[type]);
    }
  };

  // AI Question Generation Functions
  const handleAddAiQuestionType = () => {
    if (selectedType && selectedTypeCount > 0) {
      setAiQuestionTypes(prev => ({
        ...prev,
        [selectedType]: selectedTypeCount
      }));
      setSelectedType('');
      setSelectedTypeCount(1);
    }
  };

  const handleRemoveAiQuestionType = (type) => {
    setAiQuestionTypes(prev => {
      const newTypes = { ...prev };
      delete newTypes[type];
      return newTypes;
    });
  };

  const generateAIPrompt = () => {
    const questionTypePrompts = Object.entries(aiQuestionTypes)
      .map(([type, count]) => {
        const example = exampleQuestions[type];
        const instructionsMatch = example.match(/"instructions": "([^"]+)"/);
        const instructions = instructionsMatch ? instructionsMatch[1] : '';

        return `${count} ${type} questions. ${instructions}`;
      })
      .join('\n');

    const examplesSection = Object.keys(aiQuestionTypes)
      .map(type => exampleQuestions[type])
      .join(',\n');

    return `Create an assessment titled "${assessmentData.name}" in ${language} about ${assessmentData.instructions || "the given topic"}.

Please generate the following questions:
${questionTypePrompts}

Make sure the questions are:
- Related to the assessment topic
- Gradually increasing in difficulty
- Clear and unambiguous
- Appropriate for the total marks (${assessmentData.maxScore})

Format the response as a JSON object with this structure:
{
  "questions": [
    ${examplesSection}
  ]
}`;
  };

  const validateGeneratedQuestions = (requestedTypes, generatedQuestions) => {
    if (!Array.isArray(generatedQuestions)) {
      return { isValid: false, error: 'No questions were generated' };
    }

    const questionCounts = {};
    generatedQuestions.forEach((q) => {
      questionCounts[q.type] = (questionCounts[q.type] || 0) + 1;
    });

    for (const [type, count] of Object.entries(requestedTypes)) {
      if (!questionCounts[type] || questionCounts[type] < count) {
        return {
          isValid: false,
          error: `Expected ${count} questions of type ${type}, but got ${questionCounts[type] || 0}`,
        };
      }
    }

    // Additional validation for each question type
    for (const question of generatedQuestions) {
      if (!validateQuestion(transformQuestionToUIFormat(question))) {
        return {
          isValid: false,
          error: `Invalid ${question.type} question format`
        };
      }
    }

    return { isValid: true };
  };

  const handleGenerateAIQuestions = async () => {
    if (Object.keys(aiQuestionTypes).length === 0) {
      toast.warning('Please select at least one question type');
      return;
    }

    setIsGeneratingAI(true);
    setAiError(null);
    setAiSuccess(false);
    setValidationSuccess(false);

    try {
      const response = await fetch(
        'https://api.openai.com/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${api_key}`,
          },
          body: JSON.stringify({
            model: 'gpt-4-turbo-preview',
            messages: [
              {
                role: 'system',
                content: 'You are an experienced educator who creates high-quality assessment questions. Ensure questions are clear, relevant, and appropriately challenging. Make sure to format the response exactly as specified.',
              },
              {
                role: 'user',
                content: generateAIPrompt(),
              },
            ],
            max_tokens: 3000,
            temperature: 0.7,
            response_format: { type: "json_object" },
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to generate questions');
      }

      const data = await response.json();
      let generatedQuestions;

      try {
        const contentStr = data.choices[0].message.content;
        const jsonMatch = contentStr.match(/```json\n([\s\S]*?)\n```/) ||
          contentStr.match(/```([\s\S]*?)```/);

        generatedQuestions = jsonMatch ? JSON.parse(jsonMatch[1]) : JSON.parse(contentStr);
      } catch (error) {
        throw new Error('Failed to parse generated questions. The AI response was not in the expected JSON format.');
      }

      // Validate the returned questions
      const validation = validateGeneratedQuestions(aiQuestionTypes, generatedQuestions.questions);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      // Transform and add questions
      const formattedQuestions = generatedQuestions.questions.map(transformQuestionToUIFormat);
      setQuestions(prev => [...prev, ...formattedQuestions]);

      // Show success and reset
      setAiSuccess(true);
      setValidationSuccess(true);
      setAiQuestionTypes({});
    } catch (error) {
      setAiError(error.message || 'Failed to generate questions with AI');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Assessment submission
  const handleSubmit = async () => {
    setLoading(true);

    try {
      const transformedQuestions = questions.map(transformQuestionToAPIFormat);

      await axiosInstance.post(`assessments/update-assessment/${quizId}`, {
        ...assessmentData,
        questions: transformedQuestions
      });

      toast.success('Assessment and questions updated successfully!');
      navigate(`/account/user/questions/${user.user}/quiz/${quizId}/view`);
    } catch (error) {
      toast.error('Failed to update assessment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Helper functions
  const formatDate = (date) => {
    if (!date) return '';
    const dateObject = new Date(date);
    return dateObject.toISOString().split('T')[0];
  };

  // Render functions
  const renderQuestionFields = () => {
    if (!questionData.type) return null;

    switch (questionData.type) {
      case "Multiple Choice (MCQ)":
        return (
          <div>
            <TextField label="Answer" value={questionData.answer || ""} onChange={(e) => handleQuestionChange("answer", e.target.value)} fullWidth margin="normal" select>
              {questionData.options?.map((opt, i) => {
                const letter = String.fromCharCode(65 + i);
                return (
                  <MenuItem key={`answer-${i}`} value={`${letter}) ${opt}`}>
                    {letter}) {opt}
                  </MenuItem>
                );
              })}
            </TextField>

            {questionData.options?.map((option, optIndex) => (
              <TextField key={`option-${optIndex}`} label={`Option ${String.fromCharCode(65 + optIndex)}`} value={`${String.fromCharCode(65 + optIndex)}) ${option}` || ""} onChange={(e) => handleArrayFieldChange("options", e.target.value)} fullWidth margin="normal"
                InputProps={{
                  startAdornment: !`${String.fromCharCode(65 + optIndex)})` ? (
                    <span style={{ marginRight: 8 }}>
                      {String.fromCharCode(65 + optIndex)})
                    </span>
                  ) : ''
                }}
              />
            ))}
          </div>
        );

      case "True/False":
        return (
          <TextField select value={questionData.answer || ""} onChange={(e) => handleQuestionChange("answer", e.target.value)} fullWidth margin="normal">
            <MenuItem value="">Select Answer</MenuItem>
            <MenuItem value="A. True">A. True</MenuItem>
            <MenuItem value="B. False">B. False</MenuItem>
          </TextField>
        );

      case "Fill in the Blanks":
        return (
          <div>
            <TextField label="Answer" value={questionData.answer || ""} onChange={(e) => handleQuestionChange("answer", e.target.value)} fullWidth margin="normal" />
          </div>
        );

      case "Essay Questions":
        return (
          <div>
            <TextField label="Word Count" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" />
            <Typography variant="subtitle2" sx={{ mt: 2 }}>Key Points</Typography>
            {(questionData.options?.[1] || []).map((point, pointIndex) => (
              <TextField key={`point-${pointIndex}`} label={`Key Point ${pointIndex + 1}`} value={point || ""} onChange={(e) => handleArrayFieldChange("options", 1, (questionData.options?.[1] || []).map((p, i) => i === pointIndex ? e.target.value : p))} fullWidth margin="normal" />
            ))}
            <Button
              onClick={() => handleArrayFieldChange("options", 1,
                [...(questionData.options?.[1] || []), ""]
              )}
              variant="contained" color="primary" sx={{ mt: 1 }}
            >
              Add Key Point
            </Button>
          </div>
        );

      case "Short Answers":
        return (
          <div>
            <TextField label="Answer" value={questionData.answer || ""} onChange={(e) => handleQuestionChange("answer", e.target.value)} fullWidth margin="normal" multiline rows={2} />
            <TextField label="Max Words" type="number" value={questionData.maxWords || 50} onChange={(e) => handleQuestionChange("maxWords", e.target.value)} fullWidth margin="normal" />
          </div>
        );

      case "Matching Pairs":
        return (
          <div>
            <Typography variant="h6">Prompts (Column A)</Typography>
            {(questionData.options?.[0] || []).map((prompt, i) => (
              <TextField
                key={`prompt-${i}`}
                label={`Prompt ${i + 1}`}
                value={prompt || ""}
                onChange={(e) => {
                  const updatedPrompts = [...(questionData.options?.[0] || [])];
                  updatedPrompts[i] = e.target.value;
                  handleQuestionChange("options", [updatedPrompts, questionData.options?.[1] || []]);
                }}
                fullWidth
                margin="normal"
              />
            ))}
            <Button
              onClick={() => handleQuestionChange("options", [
                [...(questionData.options?.[0] || []), ""],
                questionData.options?.[1] || []
              ])}
              variant="contained"
              color="primary"
              sx={{ mb: 2 }}
            >
              Add Prompt
            </Button>

            <Typography variant="h6">Matches (Column B)</Typography>
            {(questionData.options?.[1] || []).map((match, i) => (
              <TextField
                key={`match-${i}`}
                label={`Match ${i + 1}`}
                value={match || ""}
                onChange={(e) => {
                  const updatedMatches = [...(questionData.options?.[1] || [])];
                  updatedMatches[i] = e.target.value;
                  handleQuestionChange("options", [questionData.options?.[0] || [], updatedMatches]);
                }}
                fullWidth
                margin="normal"
              />
            ))}
            <Button
              onClick={() => handleQuestionChange("options", [
                questionData.options?.[0] || [],
                [...(questionData.options?.[1] || []), ""]
              ])}
              variant="contained"
              color="primary"
              sx={{ mb: 2 }}
            >
              Add Match
            </Button>

            <TextField
              label="Answer (Format: '1-A,2-B')"
              value={questionData.answer || ""}
              onChange={(e) => handleQuestionChange("answer", e.target.value)}
              fullWidth
              margin="normal"
              helperText="Enter correct matches in format 'promptIndex-matchIndex' separated by commas"
            />
          </div>
        );

      case "Image-Based Questions":
      case "Image-Bassed Questions":
        return (
          <div>
            <TextField label="Image URL" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" />
            <TextField label="Image Description" value={questionData.options?.[1] || ""} onChange={(e) => handleArrayFieldChange("options", 1, e.target.value)} fullWidth margin="normal" />
            <TextField label="Answer" value={questionData.answer || ""} onChange={(e) => handleQuestionChange("answer", e.target.value)} fullWidth margin="normal" />
          </div>
        );

      case "Crosswords and Puzzles":
        return (
          <div>
            {Object.entries(questionData.options?.[0] || {}).map(([clue, answer], clueIndex) => (
              <div key={`clue-${clueIndex}`} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                <TextField
                  label={`Clue ${clueIndex + 1}`}
                  value={clue || ""}
                  onChange={(e) => {
                    const updatedOptions = { ...questionData.options?.[0] };
                    delete updatedOptions[clue];
                    updatedOptions[e.target.value] = answer;
                    handleArrayFieldChange("options", 0, updatedOptions);
                  }}
                  fullWidth
                  margin="normal"
                />
                <TextField
                  label="Answer"
                  value={answer || ""}
                  onChange={(e) => {
                    const updatedOptions = { ...questionData.options?.[0] };
                    updatedOptions[clue] = e.target.value;
                    handleArrayFieldChange("options", 0, updatedOptions);
                  }}
                  fullWidth
                  margin="normal"
                />
              </div>
            ))}
            <Button
              onClick={() => {
                const updatedOptions = {
                  ...questionData.options?.[0],
                  [`New Clue ${Object.keys(questionData.options?.[0] || {}).length + 1}`]: ""
                };
                handleArrayFieldChange("options", 0, updatedOptions);
              }}
              variant="contained"
              color="primary"
              sx={{ mb: 2 }}
            >
              Add Clue
            </Button>
            <TextField
              label="Final Answer Format"
              value={questionData.answer || ""}
              onChange={(e) => handleQuestionChange("answer", e.target.value)}
              fullWidth
              margin="normal"
              helperText="Format as '1: ANSWER1, 2: ANSWER2' etc."
            />
          </div>
        );

      case "Peer Review":
        return (
          <div>
            <Typography variant="h6">Evaluation Criteria</Typography>
            {Object.entries(questionData.options?.[0] || {}).map(([criterion, value], i) => (
              <div key={`criterion-${i}`} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <TextField
                  label="Criterion"
                  value={criterion || ""}
                  onChange={(e) => {
                    const updatedOptions = { ...questionData.options?.[0] };
                    delete updatedOptions[criterion];
                    updatedOptions[e.target.value] = value;
                    handleArrayFieldChange("options", 0, updatedOptions);
                  }}
                  fullWidth
                  margin="normal"
                />
                <TextField
                  label="Value"
                  value={value || ""}
                  onChange={(e) => {
                    const updatedOptions = { ...questionData.options?.[0] };
                    updatedOptions[criterion] = e.target.value;
                    handleArrayFieldChange("options", 0, updatedOptions);
                  }}
                  fullWidth
                  margin="normal"
                />
              </div>
            ))}
            <Button
              onClick={() => {
                const updatedOptions = { ...questionData.options?.[0], "New Criterion": "/10" };
                handleArrayFieldChange("options", 0, updatedOptions);
              }}
              variant="contained"
              color="primary"
              sx={{ mb: 2 }}
            >
              Add Criterion
            </Button>
          </div>
        );

      case "Project-Based":
        return (
          <div>
            <TextField label="Project Requirements" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" multiline rows={3} />
            <TextField label="Expected Deliverables" value={questionData.options?.[1] || ""} onChange={(e) => handleArrayFieldChange("options", 1, e.target.value)} fullWidth margin="normal" multiline rows={3} />
          </div>
        );

      case "Drag & Drop":
        return (
          <div>
            {Object.entries(questionData.options?.[0] || {}).map(([item, target], itemIndex) => (
              <div key={`dragitem-${itemIndex}`} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                <TextField
                  label={`Item ${itemIndex + 1}`}
                  value={item || ""}
                  onChange={(e) => {
                    const updatedOptions = { ...questionData.options?.[0] };
                    delete updatedOptions[item];
                    updatedOptions[e.target.value] = target;
                    handleArrayFieldChange("options", 0, updatedOptions);
                  }}
                  fullWidth
                  margin="normal"
                />
                <TextField
                  label="Target"
                  value={target || ""}
                  onChange={(e) => {
                    const updatedOptions = { ...questionData.options?.[0] };
                    updatedOptions[item] = e.target.value;
                    handleArrayFieldChange("options", 0, updatedOptions);
                  }}
                  fullWidth
                  margin="normal"
                />
              </div>
            ))}
            <Button
              onClick={() => {
                const updatedOptions = {
                  ...questionData.options?.[0],
                  [`Item ${Object.keys(questionData.options?.[0] || {}).length + 1}`]: ""
                };
                handleArrayFieldChange("options", 0, updatedOptions);
              }}
              variant="contained"
              color="primary"
              sx={{ mb: 2 }}
            >
              Add Item
            </Button>
            <TextField label="Answers" value={questionData.answer || ""} onChange={(e) => handleQuestionChange("answer", e.target.value)} fullWidth margin="normal" multiline rows={3} />
          </div>
        );

      case "Role Play":
        return (
          <div>
            {Object.entries(questionData.options?.[0] || {}).map(([role, instructions], roleIndex) => (
              <div key={`role-${roleIndex}`} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                <TextField
                  label={`Role ${roleIndex + 1}`}
                  value={role || ""}
                  onChange={(e) => {
                    const updatedOptions = { ...questionData.options?.[0] };
                    delete updatedOptions[role];
                    updatedOptions[e.target.value] = instructions;
                    handleArrayFieldChange("options", 0, updatedOptions);
                  }}
                  fullWidth
                  margin="normal"
                />
                <TextField
                  label="Instructions"
                  value={instructions || ""}
                  onChange={(e) => {
                    const updatedOptions = { ...questionData.options?.[0] };
                    updatedOptions[role] = e.target.value;
                    handleArrayFieldChange("options", 0, updatedOptions);
                  }}
                  fullWidth
                  margin="normal"
                />
              </div>
            ))}
            <Button
              onClick={() => {
                const updatedOptions = {
                  ...questionData.options?.[0],
                  [`Role ${Object.keys(questionData.options?.[0] || {}).length + 1}`]: ""
                };
                handleArrayFieldChange("options", 0, updatedOptions);
              }}
              variant="contained"
              color="primary"
              sx={{ mb: 2 }}
            >
              Add Role
            </Button>
          </div>
        );

      case "VR Assignments":
        return (
          <div>
            <TextField label="VR Environment URL" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" />
            <TextField label="Tasks (separated by commas)" value={questionData.options?.[1] || ""} onChange={(e) => handleArrayFieldChange("options", 1, e.target.value)} fullWidth margin="normal" multiline rows={3} />
          </div>
        );

      case "Annotated Texts":
        return (
          <div>
            <TextField
              label="Text URL" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" />
            <Typography variant="subtitle2" sx={{ mt: 2 }}>Annotations</Typography>
            {(questionData.options?.[1] || []).map((annotation, idx) => (
              <div key={`annotation-${idx}`} style={{ marginBottom: '10px' }}>
                <TextField
                  label="Theory"
                  value={annotation?.theory || ""}
                  onChange={(e) => handleObjectFieldChange("options", 1,
                    (questionData.options?.[1] || []).map((a, i) =>
                      i === idx ? { ...a, theory: e.target.value } : a
                    )
                  )}
                  fullWidth
                  margin="normal"
                />
                <TextField
                  label="Comment"
                  value={annotation?.comment || ""}
                  onChange={(e) => handleObjectFieldChange("options", 1,
                    (questionData.options?.[1] || []).map((a, i) =>
                      i === idx ? { ...a, comment: e.target.value } : a
                    )
                  )}
                  fullWidth
                  margin="normal"
                  multiline
                  rows={2}
                />
              </div>
            ))}
            <Button
              onClick={() => handleArrayFieldChange("options", 1,
                [...(questionData.options?.[1] || []), { theory: "", comment: "" }]
              )}
              variant="contained"
              color="primary"
              sx={{ mb: 2 }}
            >
              Add Annotation
            </Button>
          </div>
        );

      case "Debates":
        return (
          <div>
            <TextField label="Pro Position" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" multiline rows={2} />
            <TextField label="Con Position" value={questionData.options?.[1] || ""} onChange={(e) => handleArrayFieldChange("options", 1, e.target.value)} fullWidth margin="normal" multiline rows={2} />
          </div>
        );

      case "Data Analysis":
        return (
          <div>
            <TextField label="Dataset URL" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" multiline rows={2} />
            <TextField label="Analysis Tools/Information" value={questionData.options?.[1] || ""} onChange={(e) => handleArrayFieldChange("options", 1, e.target.value)} fullWidth margin="normal" multiline rows={3} />
          </div>
        );

      case "Interactive Diagrams":
        return (
          <div>
            <TextField label="Diagram URL" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" />
            <TextField label="Correct Labels/Answers" value={questionData.answer || ""} onChange={(e) => handleQuestionChange("answer", e.target.value)} fullWidth margin="normal" multiline rows={3} />
          </div>
        );

      case "Survey-Based":
        return (
          <div>
            <TextField label="Survey Questions (one per line)" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" multiline rows={4} />
          </div>
        );

      case "Interview Assignments":
        return (
          <div>
            <TextField label="Required Questions (separated by commas)" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" multiline rows={3} />
          </div>
        );

      case "Lab Reports":
        return (
          <div>
            <TextField label="Materials List" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" multiline rows={3} />
          </div>
        );

      case "Timeline Assignments":
        return (
          <div>
            <TextField label="Tools" value={questionData.options?.[0]?.replace("Tools: ", "") || ""} onChange={(e) => handleArrayFieldChange("options", 0, `Tools: ${e.target.value}`)} fullWidth margin="normal" />
            <TextField label="Include" value={questionData.options?.[1]?.replace("Include: ", "") || ""} onChange={(e) => handleArrayFieldChange("options", 1, `Include: ${e.target.value}`)} fullWidth margin="normal" />
          </div>
        );

      case "Presentations":
        return (
          <div>
            <TextField label="Presentation Requirements" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" multiline rows={4} />
          </div>
        );

      case "Public Speaking":
      case "Group Assignments":
      case "Mind Maps":
        return (
          <TextField label="Instructions" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" multiline rows={3} />
        );

      case "Video Response":
      case "Audio Recordings":
      case "Translation Assignments":
      case "Virtual Field Trips":
      case "Interactive Games":
        return (
          <TextField label="Media URL" value={questionData.options?.[0] || ""} onChange={(e) => handleArrayFieldChange("options", 0, e.target.value)} fullWidth margin="normal" multiline rows={1} />
        );

      case "Coding":
      case "Creative Writing":
      case "Reflective Journals":
      case "Cultural Analysis":
      case "Scenario-Based Assignment":
        return null;

      default:
        return (
          <div>
            {Array.isArray(questionData.options) && questionData.options.map((option, optIndex) => (
              <TextField key={`option-${optIndex}`} label={`Option ${optIndex + 1}`} value={option || ""} onChange={(e) => handleArrayFieldChange("options", optIndex, e.target.value)} fullWidth margin="normal" />
            ))}
            {questionData.answer && (
              <TextField label="Answer" value={questionData.answer || ""} onChange={(e) => handleQuestionChange("answer", e.target.value)} fullWidth margin="normal" />
            )}
          </div>
        );
    }
  };

  // Main component render
  return (
    <div className="flex flex-col w-full min-h-screen">
      <div className="flex-grow w-full h-full bg-slate-200 mb-4">
        <div className="w-full">
          <div className="w-full bg-white rounded shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Edit Assessment</h2>

            {/* Assessment Details Section */}
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField variant="outlined" label="Assessment title" type="text" name="name" value={assessmentData.name} onChange={handleAssessmentChange} fullWidth margin="normal" />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField variant="outlined" label="Assessment Type" type="text" name="type" disabled value={assessmentData.type || 'Manual'} onChange={handleAssessmentChange} fullWidth margin="normal" />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField variant="outlined" type="date" name="dueDate" label="Start date" value={formatDate(assessmentData.dueDate)} onChange={handleAssessmentChange} fullWidth margin="normal" />
              </Grid>
              {user.organizationType === 'Corporate' && (
                <Grid item xs={12} md={6}>
                  <TextField variant="outlined" type="date" name="endDate" label="End date" value={formatDate(assessmentData.endDate)} onChange={handleAssessmentChange} fullWidth margin="normal" />
                </Grid>
              )}
              {user.organizationType === 'School' && (
                <>
                  <Grid item xs={12} md={6}>
                    <TextField variant="outlined" type="time" name="startTime" label="Start time" value={assessmentData.startTime} onChange={handleAssessmentChange} fullWidth margin="normal" />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField variant="outlined" type="time" name="endTime" label="End time" value={assessmentData.endTime} onChange={handleAssessmentChange} fullWidth margin="normal" />
                  </Grid>
                </>
              )}
              <Grid item xs={12} md={6}>
                <TextField variant="outlined" type="number" name="maxScore" value={assessmentData.maxScore} onChange={handleAssessmentChange} label="Total Marks" fullWidth margin="normal" />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField variant="outlined" type="number" name="weightage" value={assessmentData.weightage} onChange={handleAssessmentChange} label="Passmark (%)" fullWidth margin="normal" />
              </Grid>
              <Grid item xs={12}>
                <TextField multiline variant="outlined" label="Instructions" minRows={3} name="instructions" value={assessmentData.instructions || assessmentData.description} onChange={handleAssessmentChange} fullWidth margin="normal" />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox checked={assessmentData.allowRedo === true}
                      onChange={(e) => handleAssessmentChange({
                        target: {
                          name: 'allowRedo',
                          type: 'checkbox',
                          checked: e.target.checked
                        }
                      })}
                      name="allowRedo"
                    />
                  }
                  label="Allow students to retake this assessment"
                />
              </Grid>
            </Grid>

            <Card className="p-6 mb-6 shadow-md">
              <Typography variant="h5" className="font-bold text-blue-800 mb-4">Files/Resources</Typography>
              {assessmentData?.resources?.length > 0 ? (
                <List className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                  {assessmentData?.resources.map((resource, index) => {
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
                            height="400px"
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

            <Divider sx={{ my: 4 }} />

            {/* AI Question Generation Section */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" sx={{ mb: 2, color: '#7754a3', fontWeight: 'bold' }}>
                <AiOutlineRobot style={{ display: 'inline', marginRight: '8px' }} />
                AI-Powered Question Generation
              </Typography>

              {aiError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {aiError}
                </Alert>
              )}

              {validationSuccess && (
                <Alert severity="success" sx={{ mb: 2 }}>
                  Questions validated and generated successfully!
                </Alert>
              )}

              <Snackbar open={aiSuccess} autoHideDuration={6000} onClose={() => setAiSuccess(false)} message="Questions generated successfully!" />

              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={12} md={5}>
                  <FormControl fullWidth margin="normal">
                    <Select
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      displayEmpty
                      renderValue={selectedType ? undefined : () => "Select question type"}
                    >
                      <MenuItem value="" disabled>
                        <em>Select question type</em>
                      </MenuItem>
                      {Object.keys(questionTemplates).map((type) => (
                        <MenuItem key={type} value={type} disabled={type in aiQuestionTypes}>
                          {type}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField fullWidth margin="normal" type="number" label="Number of questions" value={selectedTypeCount} onChange={(e) => setSelectedTypeCount(Math.max(1, parseInt(e.target.value) || 1))} InputProps={{ inputProps: { min: 1 }, startAdornment: <AiOutlineNumber style={{ marginRight: 8 }} /> }} />
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Select language for questions</InputLabel>
                    <Select label="Select language for questions" name="language" value={language} onChange={(e) => setLanguage(e.target.value)}>
                      <MenuItem value="English">English</MenuItem>
                      <MenuItem value="Kiswahili">Kiswahili</MenuItem>
                      <MenuItem value="Malaysian">Malaysian</MenuItem>
                      <MenuItem value="Indonesian">Indonesian</MenuItem>
                      <MenuItem value="Filipino">Filipino</MenuItem>
                      <MenuItem value="Vietnamese">Vietnamese</MenuItem>
                      <MenuItem value="Mandarin">Mandarin</MenuItem>
                      <MenuItem value="Bangladesh">Bangladesh</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Button variant="outlined" color="primary" onClick={handleAddAiQuestionType} disabled={!selectedType} sx={{ mt: 2.5, height: 40 }} fullWidth>
                    Add Question Type
                  </Button>
                </Grid>
              </Grid>

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                {Object.entries(aiQuestionTypes).map(([type, count]) => (
                  <Chip key={type} label={`${type}: ${count}`} onDelete={() => handleRemoveAiQuestionType(type)} color="primary" variant="outlined" />
                ))}
              </Box>

              {Object.keys(aiQuestionTypes).length > 0 && (
                <Button variant="contained" color="primary" startIcon={isGeneratingAI ? <CircularProgress size={20} /> : <AiOutlineRobot />} onClick={handleGenerateAIQuestions} disabled={isGeneratingAI} fullWidth sx={{ mb: 3 }}>
                  {isGeneratingAI ? "Generating Questions..." : "Generate Questions with AI"}
                </Button>
              )}
            </Box>

            <Divider sx={{ my: 4 }} />

            {/* Questions Section */}
            <Typography variant="h6" sx={{ mb: 3, color: '#7754a3', fontWeight: 'bold' }}>
              Assessment Questions ({questions.length})
            </Typography>

            {questions.length > 0 ? (
              questions.map((question, index) => (
                <Card key={index} sx={{ mb: 2, border: '1px solid #e0e0e0', borderLeft: '4px solid #7754a3' }}>
                  <Box sx={{ p: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        Question {index + 1}: {question.question}
                      </Typography>
                      <Box>
                        <IconButton color="primary" onClick={() => handleEdit(index)}>
                          <AiOutlineEdit />
                        </IconButton>
                        <IconButton color="error" onClick={() => handleDeleteQuestion(index)}>
                          <AiOutlineDelete />
                        </IconButton>
                      </Box>
                    </Box>

                    <Chip label={question.type} size="small" sx={{ my: 1 }} color="primary" variant="outlined" />

                    {question.type === "Multiple Choice (MCQ)" && (
                      <Box sx={{ mt: 1 }}>
                        {question.options?.map((opt, i) => (
                          <Typography key={`opt-${i}`} variant="body2">
                            {String.fromCharCode(65 + i)}) {opt}
                          </Typography>
                        ))}
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          <strong>Correct Answer:</strong> {question.answer}
                        </Typography>
                      </Box>
                    )}

                    {question.type === "True/False" && (
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="body2">A. True</Typography>
                        <Typography variant="body2">B. False</Typography>
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          <strong>Correct Answer:</strong> {question.answer}
                        </Typography>
                      </Box>
                    )}

                    {question.type === "Fill in the Blanks" && (
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          <strong>Answer:</strong> {question.answer}
                        </Typography>
                      </Box>
                    )}

                    {question.type === "Matching Pairs" && (
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="subtitle2">Prompts:</Typography>
                        <ul>
                          {question.options?.[0]?.map((prompt, i) => (
                            <li key={`prompt-${i}`}>{i + 1}. {prompt}</li>
                          ))}
                        </ul>
                        <Typography variant="subtitle2">Matches:</Typography>
                        <ul>
                          {question.options?.[1]?.map((match, i) => (
                            <li key={`match-${i}`}>{String.fromCharCode(65 + i)}. {match}</li>
                          ))}
                        </ul>
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          <strong>Answer:</strong> {question.answer}
                        </Typography>
                      </Box>
                    )}

                    {(question.type === "Image-Bassed Questions" || question.type === "Image-Based Questions") && (
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="body2">
                          <strong>Image URL:</strong> {question.options?.[0]}
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          <strong>Answer:</strong> {question.answer}
                        </Typography>
                      </Box>
                    )}

                    <Typography variant="body2" sx={{ mt: 1 }}>
                      <strong>Score:</strong> {question.score}
                    </Typography>
                  </Box>
                </Card>
              ))
            ) : (
              <Alert severity="info" sx={{ mb: 3 }}>
                No questions added yet. Use the AI question generator above or add questions manually below.
              </Alert>
            )}

            <Divider sx={{ my: 4 }} />

            {/* Add/Edit Question Section */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" sx={{ mb: 2, color: '#7754a3', fontWeight: 'bold' }}>
                {editingIndex !== null ? 'Edit Question' : 'Add New Question'}
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <FormControl fullWidth margin="normal">
                    <Select value={questionData.type} onChange={(e) => handleQuestionTypeChange(e.target.value)} displayEmpty renderValue={questionData.type ? undefined : () => "Select question type"}>
                      <MenuItem value=""><em>Select question type</em></MenuItem>
                      {Object.keys(questionTemplates).map((type) => (
                        <MenuItem key={type} value={type}>
                          {type}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <TextField fullWidth label="Question Text" value={questionData.question || ""} onChange={(e) => handleQuestionChange("question", e.target.value)} margin="normal" multiline rows={2} />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField fullWidth label="Score" type="number" value={questionData.score || ""} onChange={(e) => handleQuestionChange("score", e.target.value)} margin="normal" InputProps={{ inputProps: { step: "0" } }} />
                </Grid>

                <Grid item xs={12}>
                  {renderQuestionFields()}
                </Grid>

                <Grid item xs={12}>
                  <Button variant="contained" color="primary" onClick={handleSaveQuestion} disabled={!questionData.type || !questionData.question || !questionData.score} startIcon={<AiOutlineSave />}>
                    {editingIndex !== null ? 'Update Question' : 'Add Question'}
                  </Button>
                </Grid>
              </Grid>
            </Box>

            {/* Submit Button */}
            <Button variant="contained" color="primary" fullWidth onClick={handleSubmit} disabled={loading || questions.length === 0} startIcon={loading ? <CircularProgress size={20} /> : <AiOutlineSave />} sx={{ py: 1.5 }}>
              {loading ? "Saving Assessment..." : "Save Assessment and Questions"}
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="w-full bg-slate-200">
        <Footer />
      </div>

      <ToastContainer />
    </div>
  );
};

export default EditQuestions;