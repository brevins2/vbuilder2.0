import React, { useState } from "react";
import { Stepper, Step, StepLabel, Button, Radio, RadioGroup, FormControlLabel, Snackbar, Alert } from "@mui/material";
import QuestionList from "./questions/qustionlist";
import AssessmentDetails from "./questions/questionDetails";
import ManualQuestionEntry from "./questions/manualQuestions";
import AigeneratedQuestions from "./questions/aigeneratedQuestions";
import { useAuth } from "../utils/AuthContext";
import axiosInstance from "../utils/axiosInstance";

const QuestionToggleButtons = ({ packageDetails, currentMonthAssessments, currentPackage, allowedQuestions, subscriptionActive, callbackFunc }) => {
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState(false);

  const allQuestionTypes = [
    { type: "Multiple Choice (MCQ)", count: 0 },
    { type: "True/False", count: 0 },
    { type: "Fill in the Blanks", count: 0 },
    { type: "Matching Pairs", count: 0 },
    { type: "Short Answers", count: 0 },
  ];

  const initialQuestionsData = subscriptionActive === 'active' ? allowedQuestions : allQuestionTypes;

  const [selectedQuestions, setSelectedQuestions] = useState(initialQuestionsData);
  const [activeStep, setActiveStep] = useState(0);
  const [generationType, setGenerationType] = useState("");
  const [assessmentDetails, setAssessmentDetails] = useState({
    subject_title: "",
    title: "",
    passMark: "",
    totalMarks: "",
    instructions: "",
    date: "",
    endDate: "",
    startTime: "",
    endTime: "",
    difficultyLevel: "",
    subject: "",
    allowRedo: false
  });
  const [manualQuestions, setManualQuestions] = useState([]);
  const { user } = useAuth();

  const handleSelectionChange = (updatedQuestions) => {
    setSelectedQuestions(updatedQuestions);
  };

  const selectedQuestionsWithCount = selectedQuestions.filter(q => q.count > 0);
  const isNextButtonEnabled = selectedQuestionsWithCount.length > 0;

  const handleNext = () => {
    if (activeStep === 2) {
      setManualQuestions(selectedQuestionsWithCount);
    }
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const steps = [
    "Select Questions",
    "Choose Generation Type",
    "Set Assessment Details",
    "Set Questions",
  ];

  const saveAssessment = async () => {
    const assessmentData = {
      name: assessmentDetails.title,
      description: assessmentDetails.instructions,
      type: generationType,
      dueDate: assessmentDetails.date,
      endDate: assessmentDetails.endDate,
      startTime: assessmentDetails.startTime,
      endTime: assessmentDetails.endTime,
      maxScore: assessmentDetails.totalMarks,
      instructions: assessmentDetails.instructions,
      questions: manualQuestions,
      subject_id: assessmentDetails.subject,
      visibility: true,
      weightage: assessmentDetails.passMark,
      organization_id: user.organizationId,
      instructor_id: user.role_id,
      allowRedo: assessmentDetails.allowRedo === 'on'
    };

    try {
      await axiosInstance.post(`assessments/add-assessment`, assessmentData);
      setOpen(true);
      setMessage('Successfully created an assessment');

      resetAssessment();
      callbackFunc();
    } catch (error) {
      console.error("Error saving assessment:", error.response || error.request.data || error.message);
      setOpen(true);
      setMessage(error.response ? 'Error: ' + error.response.data.error : 'Error: Invalid credentials');
      setActiveStep(3);
    }
  };

  const resetAssessment = () => {
    setSelectedQuestions(initialQuestionsData);
    setActiveStep(0);
    setGenerationType("");
    setAssessmentDetails({
      subject_title: "",
      title: "",
      passMark: "",
      totalMarks: "",
      instructions: "",
      date: "",
      endDate: "",
      startTime: "",
      endTime: "",
      difficultyLevel: "",
      subject: "",
    });
    setManualQuestions([]);
  };

  const handleClose = (event, reason) => {
    if (reason !== 'clickaway') setOpen(false);
  };

  return (
    <div className="space-y-5">
      <Stepper activeStep={activeStep} alternativeLabel>
        {steps.map((label, index) => (
          <Step key={index}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {activeStep === 0 && (
        <div className="px-4">
          <h1 className="mb-4">Questions</h1>
          <QuestionList questions={initialQuestionsData} onSelectionChange={handleSelectionChange} />
          <Button onClick={handleNext} disabled={!isNextButtonEnabled} variant="contained" color="primary" className="mt-4">
            Next
          </Button>
        </div>
      )}

      {activeStep === 1 && (
        <div>
          <h2 className="mb-4">Choose Generation Type</h2>
          <RadioGroup aria-label="generation-type" name="generationType" value={generationType} onChange={(e) => setGenerationType(e.target.value)}>
            <FormControlLabel value="AI" control={<Radio />} label="AI Generation" />
            <FormControlLabel value="Manual" control={<Radio />} label="Manual Selection" />
          </RadioGroup>
          <div className="flex gap-2">
            <Button onClick={handleBack} variant="outlined">
              Back
            </Button>
            <Button onClick={handleNext} variant="contained" color="primary" disabled={!generationType}>
              Next
            </Button>
          </div>
        </div>
      )}

      {activeStep === 2 && (
        <>
          <AssessmentDetails assessment={assessmentDetails} onChange={setAssessmentDetails} />
          <div className="mt-4 flex gap-2">
            <Button onClick={handleBack} variant="outlined">
              Back
            </Button>
            <Button onClick={handleNext} variant="contained" color="primary" disabled={!assessmentDetails.title || !assessmentDetails.subject}>
              Next
            </Button>
          </div>
        </>
      )}

      {activeStep === 3 && (
        <>
          {generationType === "Manual" ? (
            <ManualQuestionEntry questions={manualQuestions} onQuestionChange={setManualQuestions} questionLimits={selectedQuestions} />
          ) : (
            <AigeneratedQuestions questionTitle={assessmentDetails.title} onQuestionChange={setManualQuestions} questionLimits={selectedQuestions} totalMarks={assessmentDetails.totalMarks} subject={assessmentDetails.subject_title} />
          )}
          <div className="mt-4 flex gap-2">
            <Button onClick={handleBack} variant="outlined">
              Back
            </Button>
            {manualQuestions.length > 1 ?
              <Button onClick={() => { saveAssessment(); }} variant="contained" color="primary" disabled={(packageDetails?.name === 'Free Forever' && currentMonthAssessments >= 50) || (packageDetails?.name === 'Starter' && currentMonthAssessments >= 200)}>
                {(packageDetails?.name === 'Free Forever' && currentMonthAssessments >= 50) || (packageDetails?.name === 'Starter' && currentMonthAssessments >= 200) ? `Upgrade ${packageDetails?.name} create another assessment` : "Submit"}{manualQuestions.length}
              </Button>
              :
              <Button variant="contained" color="primary" disabled>
                Generate questions first
              </Button>
            }
          </div>
        </>
      )}

      <Snackbar open={open} autoHideDuration={3000} onClose={handleClose} anchorOrigin={{ vertical: "top", horizontal: "right" }}>
        <Alert severity={message.startsWith('Error:') ? 'error' : 'success'}>
          {message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default QuestionToggleButtons;
