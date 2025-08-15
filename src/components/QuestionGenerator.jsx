import React, { useState } from "react";
import { Modal, Button, Select, MenuItem, FormControl, InputLabel, CircularProgress } from "@mui/material";
import AddIcon from '@mui/icons-material/Add';

// Reusable Question Generator component
const QuestionGenerator = ({ questionTypes, onGenerate }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [generationType, setGenerationType] = useState("");
    const [numQuestions, setNumQuestions] = useState(0);
    const [selectedQuestionType, setSelectedQuestionType] = useState("");
    const [generatingQuestions, setGeneratingQuestions] = useState(false);

    const handleGenerateManualQuestions = () => {
        setGeneratingQuestions(true);
        onGenerate({ questionType: selectedQuestionType, numberOfQuestions: numQuestions })
            .then(() => {
                setGeneratingQuestions(false);
                setIsModalOpen(false);
            })
            .catch(() => {
                setGeneratingQuestions(false);
            });
    };

    // Handle modal open/close
    const toggleModal = () => {
        setIsModalOpen((prev) => !prev);
    };

    const handleSelectChange = (event) => {
        const selectedType = event.target.value;
        setGenerationType(selectedType);
        if (selectedType === "Manual") {
            setIsModalOpen(true);
        } else {
            onGenerate({ generationType: "AI" });
        }
    };

    return (
        <div>
            <FormControl fullWidth>
                <InputLabel>Select Generation Type</InputLabel>
                <Select value={generationType} onChange={handleSelectChange} label="Select Generation Type">
                    <MenuItem value="AI">Generate with AI</MenuItem>
                    <MenuItem value="Manual">Manually Generate Questions</MenuItem>
                </Select>
            </FormControl>

            <Modal open={isModalOpen} onClose={toggleModal}>
                <div className="modal-content">
                    <h2>Manual Question Generation</h2>
                    <form onSubmit={(e) => {
                        e.preventDefault();
                        handleGenerateManualQuestions();
                    }}
                    >
                        <div>
                            <label>Question Type</label>
                            <Select value={selectedQuestionType} onChange={(e) => setSelectedQuestionType(e.target.value)}>
                                <MenuItem value="">Select Question Type</MenuItem>
                                {questionTypes.map((type, index) => (
                                    <MenuItem key={index} value={type}>
                                        {type}
                                    </MenuItem>
                                ))}
                            </Select>
                        </div>

                        <div>
                            <label>Number of Questions</label>
                            <input type="number" value={numQuestions} onChange={(e) => setNumQuestions(e.target.value)} min="1" required />
                        </div>

                        <Button type="submit" variant="contained" color="primary" disabled={generatingQuestions}>
                            {generatingQuestions ? <CircularProgress size={24} /> : "Generate Questions"}
                        </Button>
                    </form>
                </div>
            </Modal>
        </div>
    );
};

export default QuestionGenerator;
