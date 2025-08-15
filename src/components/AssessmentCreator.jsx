import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Button, Card, CardContent, TextField, Typography, Box, Grid, Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress, Stack, Alert, FormControl, InputLabel, MenuItem, Select, Chip } from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, ArrowBack as ArrowBackIcon, Sync as SyncIcon, SmartToy as AIIcon, Add as AddIcon } from '@mui/icons-material';
import QuestionType from './QuestionType';
import axios from 'axios';

const api_key = import.meta.env.VITE_OPENAI_KEY;
// Add API URL based on environment
const API_URL = import.meta.env.MODE === 'development' 
  ? 'http://localhost:4000'
  : 'https://api.vlearned.com';

const QUESTION_TYPES = {
  mcq: {
    label: 'Multiple Choice',
    description: 'Questions with multiple options and one correct answer',
  },
  trueFalse: {
    label: 'True/False',
    description: 'Binary choice questions with True or False as answers',
  },
  essay: {
    label: 'Essay',
    description: 'Long-form questions requiring detailed written responses',
  },
  shortAnswer: {
    label: 'Short Answer',
    description: 'Brief responses, typically one or two sentences',
  },
  matching: {
    label: 'Matching',
    description: 'Pair related items from two different columns',
  },
  fillInBlanks: {
    label: 'Fill in the Blanks',
    description: 'Complete sentences by filling in missing words',
  },
};

// QuestionTypes Component
const QuestionTypesSelector = ({ selectedTypes, onTypeChange }) => {
  const [selectedType, setSelectedType] = useState('');
  const [quantity, setQuantity] = useState('');

  const handleAddType = () => {
    if (selectedType && quantity > 0) {
      onTypeChange({
        ...selectedTypes,
        [selectedType]: parseInt(quantity, 10),
      });
      setSelectedType('');
      setQuantity('');
    }
  };

  const handleRemoveType = (typeToRemove) => {
    const newTypes = { ...selectedTypes };
    delete newTypes[typeToRemove];
    onTypeChange(newTypes);
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle1" sx={{ mb: 2 }}>
        Question Types
      </Typography>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={6}>
          <FormControl fullWidth>
            <InputLabel>Question Type</InputLabel>
            <Select value={selectedType} label="Question Type" onChange={(e) => setSelectedType(e.target.value)}>
              {Object.entries(QUESTION_TYPES).map(([key, { label }]) => (
                <MenuItem key={key} value={key} disabled={key in selectedTypes}>
                  {label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={3}>
          <TextField label="Quantity" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} fullWidth inputProps={{ min: 1 }} />
        </Grid>
        <Grid item xs={3}>
          <Button variant="contained" onClick={handleAddType} disabled={!selectedType || !quantity} fullWidth sx={{ height: '100%' }}>
            Add Type
          </Button>
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {Object.entries(selectedTypes).map(([type, count]) => (
          <Chip key={type} label={`${QUESTION_TYPES[type].label}: ${count}`} onDelete={() => handleRemoveType(type)} sx={{ mb: 1 }} />
        ))}
      </Box>

      {Object.entries(selectedTypes).length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Selected Types:
          </Typography>
          {Object.entries(selectedTypes).map(([type, count]) => (
            <Box key={type} sx={{ mt: 1 }}>
              <Typography variant="body2">
                <strong>{QUESTION_TYPES[type].label}</strong> ({count}{' '}
                questions)
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {QUESTION_TYPES[type].description}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

QuestionTypesSelector.propTypes = {
  selectedTypes: PropTypes.object.isRequired,
  onTypeChange: PropTypes.func.isRequired,
};

const AssessmentForm = ({ newAssessment, setNewAssessment }) => (
  <Stack spacing={2} sx={{ mt: 2 }}>
    <TextField label="Title" name="title" fullWidth value={newAssessment.title} onChange={(e) =>
        setNewAssessment((prev) => ({
          ...prev,
          [e.target.name]: e.target.value,
        }))
      }
      required
    />
    <Grid container spacing={2}>
      <Grid item xs={6}>
        <TextField label="Pass Mark" name="passmark" type="number" fullWidth value={newAssessment.passmark} onChange={(e) =>
            setNewAssessment((prev) => ({
              ...prev,
              [e.target.name]: e.target.value,
            }))
          }
          required
        />
      </Grid>
      <Grid item xs={6}>
        <TextField label="Total Marks" name="totalMarks" type="number" fullWidth value={newAssessment.totalMarks} onChange={(e) =>
            setNewAssessment((prev) => ({
              ...prev,
              [e.target.name]: e.target.value,
            }))
          }
          required
        />
      </Grid>
    </Grid>
    <TextField label="Description" name="description" multiline rows={3} fullWidth value={newAssessment.description} onChange={(e) =>
        setNewAssessment((prev) => ({
          ...prev,
          [e.target.name]: e.target.value,
        }))
      }
      required
    />
    <QuestionType selectedTypes={newAssessment.questionTypes} onTypeChange={(newTypes) =>
        setNewAssessment((prev) => ({
          ...prev,
          questionTypes: newTypes,
        }))
      }
    />
  </Stack>
);

AssessmentForm.propTypes = {
  newAssessment: PropTypes.object.isRequired,
  setNewAssessment: PropTypes.func.isRequired,
};

const AssessmentCreator = () => {
  const [assessments, setAssessments] = useState([
    {
      id: 1,
      title: 'Biology Test',
      passmark: 60,
      totalMarks: 100,
      description: 'End of semester biology test',
      questionTypes: { mcq: 2, trueFalse: 1, essay: 1 },
      generatedQuestions: [],
    },
    {
      id: 2,
      title: 'Physics Quiz',
      passmark: 50,
      totalMarks: 50,
      description: 'Weekly physics quiz',
      questionTypes: { mcq: 3, trueFalse: 2 },
      generatedQuestions: [],
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  // const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [error, setError] = useState(null);
  const [showQuestionsDialog, setShowQuestionsDialog] = useState(false);

  const [newAssessment, setNewAssessment] = useState({
    title: '',
    passmark: '',
    totalMarks: '',
    description: '',
    questionTypes: {},
    generatedQuestions: [],
  });

  // Add state for return URL
  const [returnUrl, setReturnUrl] = useState(null);
  
  // Add state for assessment ID from VLLMS
  const [assessmentId, setAssessmentId] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);
  
  // Add state for assessment details from VLLMS
  const [vllmsAssessment, setVllmsAssessment] = useState(null);
  const [isAIEnabled, setIsAIEnabled] = useState(false);

  // Parse URL parameters on component mount and fetch assessment details
  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const returnUrlParam = queryParams.get('returnUrl');
    if (returnUrlParam) {
      setReturnUrl(returnUrlParam);
    }
    
    // Extract assessment ID from the URL path
    const pathParts = window.location.pathname.split('/');
    const id = pathParts[pathParts.length - 1];
    if (id && id.length > 10) {  // Simple validation that it looks like a UUID
      setAssessmentId(id);
      
      // Fetch assessment details from VLLMS
      const fetchAssessmentDetails = async () => {
        try {
          // Get token from local storage
          const token = localStorage.getItem('access_token');
          
          if (token) {
            const response = await axios.get(
              `${API_URL}/assessments/${id}`,
              { 
                headers: { 
                  'Authorization': `Bearer ${token}`
                } 
              }
            );
            
            if (response.data.status === "OK" && response.data.data) {
              setVllmsAssessment(response.data.data);
              
              // Check if AI generation is enabled for this assessment
              setIsAIEnabled(response.data.data.type === 'AI');
              
              // Create initial assessment if not already in list
              const existingAssessment = assessments.find(a => a.id === id);
              if (!existingAssessment) {
                const newAssessmentItem = {
                  id: id,
                  title: response.data.data.name,
                  passmark: response.data.data.weightage,
                  totalMarks: response.data.data.maxScore,
                  description: response.data.data.instructions || 'No description provided',
                  questionTypes: { mcq: 3, trueFalse: 2 }, // Default types
                  generatedQuestions: [],
                  isAIEnabled: response.data.data.type === 'AI'
                };
                
                setAssessments(prev => [...prev, newAssessmentItem]);
              }
            }
          }
        } catch (err) {
          console.error("Error fetching assessment details:", err);
          // Don't set error state here to avoid showing error on initial load
        }
      };
      
      fetchAssessmentDetails();
      
      // Fetch existing questions if available
      const fetchExistingQuestions = async () => {
        try {
          const token = localStorage.getItem('access_token');
          
          if (token) {
            const response = await axios.get(
              `${API_URL}/assessments/questions/${id}`,
              { 
                headers: { 
                  'Authorization': `Bearer ${token}`
                } 
              }
            );
            
            if (response.data.status === "OK" && response.data.data?.questions?.length > 0) {
              // Format the questions for our UI
              const formattedQuestions = response.data.data.questions.map(q => ({
                type: q.type.toLowerCase().includes('multiple') ? 'mcq' : 
                      q.type.toLowerCase().includes('true') ? 'trueFalse' : 
                      q.type.toLowerCase().includes('essay') ? 'essay' : 
                      q.type.toLowerCase().includes('fill') ? 'fillInBlanks' : 'shortAnswer',
                question: q.question,
                options: q.options,
                correctAnswer: q.answer,
                marks: q.score
              }));
              
              // Update the assessment with existing questions
              setAssessments(prev => 
                prev.map(a => a.id === id ? 
                  { ...a, generatedQuestions: formattedQuestions } : a
                )
              );
            }
          }
        } catch (err) {
          console.error("Error fetching questions:", err);
        }
      };
      
      fetchExistingQuestions();
    }
  }, []);

  const generatePrompt = (assessment) => {
    const questionTypePrompts = Object.entries(assessment.questionTypes)
      .map(([type, count]) => {
        let typeSpecificInstructions = '';
        switch (type) {
          case 'mcq':
            typeSpecificInstructions =
              'Each question should have 4 options (A, B, C, D) with one correct answer';
            break;
          case 'trueFalse':
            typeSpecificInstructions =
              'Each question should have a clear true/false answer';
            break;
          case 'essay':
            typeSpecificInstructions =
              'Include suggested word count and key points to cover';
            break;
          case 'shortAnswer':
            typeSpecificInstructions =
              'Include a model answer and maximum word limit';
            break;
          case 'matching':
            typeSpecificInstructions =
              'Create pairs of related items that need to be matched';
            break;
          case 'fillInBlanks':
            typeSpecificInstructions =
              'Create sentences with clear context for the missing words';
            break;
        }
        return `${count} ${QUESTION_TYPES[type].label} questions. ${typeSpecificInstructions}`;
      })
      .join('\n');

    return `Create an assessment titled "${assessment.title}" about ${assessment.description}.

Please generate the following questions:
${questionTypePrompts}

Make sure the questions are:
- Related to the assessment topic
- Gradually increasing in difficulty
- Clear and unambiguous
- Appropriate for the total marks (${assessment.totalMarks})

Format the response as a JSON object with this structure:
{
  "questions": [
    {
      "type": "mcq",
      "question": "...",
      "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "correctAnswer": "A",
      "marks": 5
    },
    {
      "type": "trueFalse",
      "question": "...",
      "correctAnswer": true,
      "marks": 2
    },
    {
      "type": "essay",
      "question": "...",
      "suggestedLength": "500 words",
      "keyPoints": ["...", "...", "..."],
      "marks": 20
    },
    {
      "type": "shortAnswer",
      "question": "...",
      "sampleAnswer": "...",
      "maxWords": 50,
      "marks": 5
    },
    {
      "type": "matching",
      "question": "Match the following items:",
      "pairs": [
        {"left": "...", "right": "..."},
        {"left": "...", "right": "..."}
      ],
      "marks": 10
    },
    {
      "type": "fillInBlanks",
      "sentence": "... ___ ... ___ ...",
      "answers": ["word1", "word2"],
      "marks": 4
    }
  ]
}`;
  };

  // Function to sync questions with VLLMS
  const syncWithVLLMS = async (assessment) => {
    if (!assessmentId) {
      setError("Cannot sync: No assessment ID found");
      return false;
    }
    
    try {
      setSyncing(true);
      setSyncSuccess(false);
      
      // Format questions for the API
      const formattedQuestions = assessment.generatedQuestions.map(q => ({
        question: q.question,
        options: q.options || [],
        type: q.type,
        answer: q.answer || '',
        score: q.score || (assessment.totalMarks / assessment.generatedQuestions.length)
      }));
      
      // Get token from local storage
      const token = localStorage.getItem('access_token');
      
      // Make the API call
      const response = await axios.post(
        `${API_URL}/assessments/${assessmentId}/sync-questions`, 
        { questions: formattedQuestions },
        { 
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          } 
        }
      );
      
      if (response.data.status === "OK") {
        setSyncSuccess(true);
        return true;
      } else {
        setError("Failed to sync questions with VLLMS");
        return false;
      }
    } catch (err) {
      console.error("Error syncing with VLLMS:", err);
      setError(err.response?.data?.error || "Failed to communicate with VLLMS");
      return false;
    } finally {
      setSyncing(false);
    }
  };

  // Modified handleGenerateQuestions to work for both new and existing assessments
  const handleGenerateQuestions = async (assessment) => {
    setGeneratingQuestions(true);
    setError(null);

    // Check if AI generation is enabled or if the assessment type is AI
    if (!isAIEnabled && vllmsAssessment && vllmsAssessment.type !== 'AI') {
      setError("AI question generation is only available for assessments with type 'AI'");
      setGeneratingQuestions(false);
      return;
    }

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
            model: 'gpt-4-turbo-preview', // Updated to use GPT-4 for better question generation
            messages: [
              {
                role: 'system',
                content:
                  'You are an experienced educator who creates high-quality assessment questions. Ensure questions are clear, relevant, and appropriately challenging.',
              },
              {
                role: 'user',
                content: generatePrompt(assessment),
              },
            ],
            max_tokens: 2000, // Increased token limit for longer responses
            temperature: 0.7, // Balanced between creativity and consistency
          }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error?.message || 'Failed to generate questions',
        );
      }

      const data = await response.json();
      let generatedQuestions;

      try {
        generatedQuestions = JSON.parse(data.choices[0].message.content);
      } catch {
        throw new Error('Failed to parse generated questions');
      }

      // Validate the returned questions match the requested types and counts
      const questionsValidation = validateGeneratedQuestions(
        assessment.questionTypes,
        generatedQuestions.questions,
      );

      if (!questionsValidation.isValid) {
        throw new Error(
          `Invalid question generation: ${questionsValidation.error}`,
        );
      }

      setAssessments((prevAssessments) =>
        prevAssessments.map((a) =>
          a.id === assessment.id
            ? { ...a, generatedQuestions: generatedQuestions.questions }
            : a,
        ),
      );

      setShowQuestionsDialog(true);

      // Attempt to sync with VLLMS after generating questions
      if (assessmentId) {
        await syncWithVLLMS({
          ...assessment,
          generatedQuestions: generatedQuestions.questions
        });
      }
    } catch (error) {
      console.error('Question generation error:', error);
      setError(
        error.message || 'Failed to generate questions. Please try again.',
      );
    } finally {
      setGeneratingQuestions(false);
    }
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
      if (!questionCounts[type] || questionCounts[type] !== count) {
        return {
          isValid: false,
          error: `Expected ${count} questions of type ${type}, but got ${questionCounts[type] || 0}`,
        };
      }
    }

    return { isValid: true };
  };

  const handleDelete = () => {
    setAssessments((prev) =>
      prev.filter((assessment) => assessment.id !== deleteId),
    );
    setShowDeleteDialog(false);
    setDeleteId(null);
  };

  const handleEdit = (assessment) => {
    setNewAssessment(assessment);
    setIsEditing(true);
    setShowForm(true);
  };

  // Update handleReturnToVLLMS to sync before returning
  const handleReturnToVLLMS = async () => {
    if (assessmentId) {
      // Find assessment with generated questions
      const assessmentWithQuestions = assessments.find(a => a.generatedQuestions.length > 0);
      
      if (assessmentWithQuestions) {
        const syncSuccess = await syncWithVLLMS(assessmentWithQuestions);
        if (syncSuccess && returnUrl) {
          window.location.href = returnUrl;
        }
      } else if (returnUrl) {
        window.location.href = returnUrl;
      }
    } else if (returnUrl) {
      window.location.href = returnUrl;
    }
  };

  const handleSave = async () => {
    if (isEditing) {
      setAssessments((prev) =>
        prev.map((assessment) =>
          assessment.id === newAssessment.id ? newAssessment : assessment,
        ),
      );
    } else {
      setAssessments((prev) => [...prev, { ...newAssessment, id: Date.now() }]);
    }
    setShowForm(false);
    setNewAssessment({
      title: '',
      passmark: '',
      totalMarks: '',
      description: '',
      questionTypes: {},
      generatedQuestions: [],
    });
    setIsEditing(false);
    
    // After saving locally, sync with VLLMS if we have an ID
    if (assessmentId) {
      // Find assessment with generated questions (either the edited one or new one)
      const updatedAssessments = isEditing 
        ? [...assessments.filter(a => a.id !== newAssessment.id), newAssessment]
        : [...assessments, { ...newAssessment, id: Date.now() }];
      
      const assessmentWithQuestions = updatedAssessments.find(
        a => a.generatedQuestions.length > 0 && 
            (isEditing ? a.id === newAssessment.id : a.id === Date.now())
      );
      
      if (assessmentWithQuestions) {
        await syncWithVLLMS(assessmentWithQuestions);
      }
    }
    
    // If we have a return URL and questions have been saved, show a confirmation dialog
    if (returnUrl) {
      const confirmReturn = window.confirm('Assessment questions saved. Return to VLLMS?');
      if (confirmReturn) {
        handleReturnToVLLMS();
      }
    }
  };

  return (
    <div>
      {/* Add Return to VLLMS button if returnUrl exists */}
      {returnUrl && (
        <Box sx={{ display: 'flex', mb: 2, gap: 2 }}>
          <Button 
            variant="outlined" 
            startIcon={<ArrowBackIcon />} 
            onClick={handleReturnToVLLMS}
          >
            Return to VLLMS
          </Button>
          
          {assessmentId && (
            <Button 
              variant="outlined" 
              color="secondary"
              startIcon={syncing ? <CircularProgress size={20} /> : <SyncIcon />}
              onClick={() => {
                const assessmentWithQuestions = assessments.find(a => a.generatedQuestions.length > 0);
                if (assessmentWithQuestions) {
                  syncWithVLLMS(assessmentWithQuestions);
                } else {
                  setError("No questions to sync");
                }
              }}
              disabled={syncing}
            >
              Sync Questions with VLLMS
            </Button>
          )}
        </Box>
      )}
      
      {syncSuccess && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Questions successfully synced with VLLMS
        </Alert>
      )}
      
      {/* Show assessment ID if available */}
      {assessmentId && (
        <Typography variant="body2" sx={{ mb: 2 }}>
          Working on Assessment ID: {assessmentId}
        </Typography>
      )}
      
      <Button variant="contained" startIcon={<AddIcon />} onClick={() => { 
        setShowForm(true);
        setIsEditing(false);
      }} sx={{ mb: 2 }}>
        Create Assessment
      </Button>

      {error && <Alert severity="error">{error}</Alert>}

      {assessments.map((assessment) => (
        <Card key={assessment.id} sx={{ mb: 2 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Typography variant="h5">{assessment.title}</Typography>
              
              {/* Show AI badge if applicable */}
              {(assessment.isAIEnabled || (vllmsAssessment && vllmsAssessment.type === 'AI')) && (
                <Chip 
                  icon={<AIIcon />} 
                  label="AI-Powered" 
                  color="primary" 
                  size="small" 
                  variant="outlined"
                  sx={{ ml: 2 }}
                />
              )}
            </Box>
            <Typography variant="body2" color="text.secondary">
              {assessment.description}
            </Typography>
            <Typography variant="body1">
              Pass Mark: {assessment.passmark}
            </Typography>
            <Typography variant="body1">
              Total Marks: {assessment.totalMarks}
            </Typography>
            <Box sx={{ mt: 2 }}>
              {/* Show AI generation button if it's an AI assessment or if isAIEnabled is true */}
              {(assessment.isAIEnabled || (vllmsAssessment && vllmsAssessment.type === 'AI')) && (
                <Button 
                  variant="contained" 
                  color="primary" 
                  startIcon={generatingQuestions ? <CircularProgress size={24} /> : <AIIcon />} 
                  onClick={() => handleGenerateQuestions(assessment)} 
                  disabled={generatingQuestions}
                >
                  {generatingQuestions ? 'Generating...' : 'Generate Questions with AI'}
                </Button>
              )}
              <Button variant="outlined" color="secondary" startIcon={<EditIcon />} onClick={() => handleEdit(assessment)} sx={{ ml: 2 }}>
                Edit
              </Button>
              <Button variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={() => { setDeleteId(assessment.id); setShowDeleteDialog(true); }} sx={{ ml: 2 }}>
                Delete
              </Button>
            </Box>
          </CardContent>
        </Card>
      ))}

      {/* Dialog to view generated questions */}
      <Dialog open={showQuestionsDialog} onClose={() => setShowQuestionsDialog(false)}>
        <DialogTitle>Generated Questions</DialogTitle>
        <DialogContent>
          {assessments
            .filter((assessment) => assessment.generatedQuestions.length > 0)
            .map((assessment) => (
              <Box key={assessment.id} sx={{ mb: 2 }}>
                <Typography variant="h6">{assessment.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {assessment.description}
                </Typography>
                <Typography variant="subtitle2">
                  Generated Questions:
                </Typography>
                {assessment.generatedQuestions.map((question, index) => (
                  <Box key={index} sx={{ mb: 1 }}>
                    <Typography variant="body2">
                      {index + 1}. {question.question}
                    </Typography>
                    {question.options && (
                      <Box sx={{ pl: 2 }}>
                        {question.options.map((option, idx) => (
                          <Typography key={idx} variant="body2">
                            - {option}
                          </Typography>
                        ))}
                      </Box>
                    )}
                  </Box>
                ))}
              </Box>
            ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowQuestionsDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog open={showDeleteDialog} onClose={() => setShowDeleteDialog(false)} >
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this assessment?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog open={showForm} onClose={() => setShowForm(false)}>
        <DialogTitle>
          {isEditing ? 'Edit Assessment' : 'Create Assessment'}
        </DialogTitle>
        <DialogContent>
          <AssessmentForm
            newAssessment={newAssessment}
            setNewAssessment={setNewAssessment}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowForm(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

AssessmentCreator.propTypes = {
  assessment: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      passmark: PropTypes.number.isRequired,
      totalMarks: PropTypes.number.isRequired,
      description: PropTypes.string.isRequired,
      questionTypes: PropTypes.shape({
        mcq: PropTypes.number.isRequired,
        trueFalse: PropTypes.number.isRequired,
        essay: PropTypes.number.isRequired,
      }).isRequired,
      generatedQuestions: PropTypes.array.isRequired,
    }),
  ),
};

export default AssessmentCreator;
