import React, { useEffect, useState } from "react";
import { TextField, Button, Typography, Select, MenuItem, FormControl, InputLabel } from "@mui/material";

const ManualQuestionEntry = ({ questions, onQuestionChange, questionLimits }) => {
    const [newQuestions, setNewQuestions] = useState(Array.isArray(questions) ? [...questions] : []);
    const [savedQuestions, setSavedQuestions] = useState([]);

    // Get available question types from questionLimits
    const getAvailableQuestionTypes = () => {
        return questionLimits
            .filter(q => q.selected)
            .map(q => q.type);
    };

    // Check if we can add more of this question type
    const canAddMoreOfType = (type) => {
        const limit = questionLimits.find(q => q.type === type);
        if (!limit) return false;

        const currentCount = savedQuestions.filter(q => q.type === type).length;
        return currentCount < limit.count;
    };

    const handleQuestionChange = (index, field, value) => {
        const updatedQuestions = [...newQuestions];
        updatedQuestions[index] = { ...updatedQuestions[index], [field]: value };
        setNewQuestions(updatedQuestions);
    };

    const handleArrayFieldChange = (index, field, arrayIndex, value) => {
        const updatedQuestions = [...newQuestions];
        const updatedArray = [...(updatedQuestions[index][field] || [])];
        updatedArray[arrayIndex] = value;
        updatedQuestions[index] = { ...updatedQuestions[index], [field]: updatedArray };
        setNewQuestions(updatedQuestions);
    };

    const handleObjectFieldChange = (index, field, key, value) => {
        const updatedQuestions = [...newQuestions];
        const updatedObject = { ...(updatedQuestions[index][field] || {}) };
        updatedObject[key] = value;
        updatedQuestions[index] = { ...updatedQuestions[index], [field]: updatedObject };
        setNewQuestions(updatedQuestions);
    };

    const addMoreQuestion = (type) => {
        if (!canAddMoreOfType(type)) {
            alert(`You've reached the maximum number of ${type} questions allowed.`);
            return;
        }

        const baseQuestion = {
            type,
            question: "",
            score: "",
        };

        // Type-specific initializations
        switch (type) {
            case "Multiple Choice (MCQ)":
                Object.assign(baseQuestion, {
                    options: ["", "", "", ""], // Empty options that will be prefixed with A), B), etc.
                    answer: ""
                });
                break;
            case "Fill in the Blanks":
                Object.assign(baseQuestion, {
                    answer: ""
                });
                break;
            case "True/False":
                Object.assign(baseQuestion, {
                    options: ["True", "False"],
                    answer: ""
                });
                break;
            case "Essay Questions":
                Object.assign(baseQuestion, {
                    options: ["", []], // Word count and key points
                });
                break;
            case "Short Answers":
                Object.assign(baseQuestion, {
                    answer: ""
                });
                break;
            case "Case Studies":
                Object.assign(baseQuestion, {
                    options: [""] // Case study prompt
                });
                break;
            case "Interactive Simulations":
                Object.assign(baseQuestion, {
                    options: [""] // Simulation instructions
                });
                break;
            case "Crosswords and Puzzles":
                Object.assign(baseQuestion, {
                    options: [{}], // Clues and answers
                    answer: "" // Final answer format
                });
                break;
            case "Peer Review":
                Object.assign(baseQuestion, {
                    options: [{}] // Evaluation criteria
                });
                break;
            case "Project-Based":
                Object.assign(baseQuestion, {
                    options: ["", ""] // Requirements and deliverables
                });
                break;
            case "Matching Pairs":
                Object.assign(baseQuestion, {
                    options: [[], []], // Prompts and matches
                    answer: ""
                });
                break;
            case "Image-Based Questions":
                Object.assign(baseQuestion, {
                    options: ["", ""], // Image URL and description
                });
                break;
            case "Drag & Drop":
                Object.assign(baseQuestion, {
                    options: [{}], // Items and targets
                    answer: "" // Correct labels/answers
                });
                break;
            case "Role Play":
                Object.assign(baseQuestion, {
                    options: [{}] // Roles and instructions
                });
                break;
            case "VR Assignments":
                Object.assign(baseQuestion, {
                    options: ["", ""] // VR environment URL and tasks
                });
                break;
            case "Annotated Texts":
                Object.assign(baseQuestion, {
                    options: ["", ""] // Text URL and instructions
                });
                break;
            case "Debates":
                Object.assign(baseQuestion, {
                    options: ["", ""] // Pro and con positions
                });
                break;
            case "Data Analysis":
                Object.assign(baseQuestion, {
                    options: ["", ""] // Dataset and questions
                });
                break;
            case "Interactive Diagrams":
                Object.assign(baseQuestion, {
                    options: [""], // Diagram URL
                    answer: "" // Correct labels/answers
                });
                break;
            case "Reflective Journals":
                Object.assign(baseQuestion, {
                    options: [""] // Reflection prompts
                });
                break;
            case "Cultural Analysis":
                Object.assign(baseQuestion, {
                    options: [""] // Analysis framework
                });
                break;
            case "Public Speaking":
                Object.assign(baseQuestion, {
                    options: [""] // Speech requirements
                });
                break;
            case "Scenario-Based Assignment":
                Object.assign(baseQuestion, {
                    options: [""] // Scenario description
                });
                break;
            case "Coding":
                Object.assign(baseQuestion, {
                    options: [""] // Coding problem
                });
                break;
            case "Group Assignments":
                Object.assign(baseQuestion, {
                    options: [""] // Group instructions
                });
                break;
            case "Creative Writing":
                Object.assign(baseQuestion, {
                    options: [""] // Writing prompt
                });
                break;
            case "Translation Assignments":
                Object.assign(baseQuestion, {
                    options: [""] // Text to translate
                });
                break;
            case "Virtual Field Trips":
                Object.assign(baseQuestion, {
                    options: [""] // Trip instructions
                });
                break;
            case "Interview Assignments":
                Object.assign(baseQuestion, {
                    options: [""] // Required questions
                });
                break;
            case "Survey-Based":
                Object.assign(baseQuestion, {
                    options: [""] // Survey questions
                });
                break;
            case "Lab Reports":
                Object.assign(baseQuestion, {
                    options: [""] // Lab materials
                });
                break;
            case "Interactive Games":
                Object.assign(baseQuestion, {
                    options: [""] // Game instructions
                });
                break;
            case "Timeline Assignments":
                Object.assign(baseQuestion, {
                    options: ["Tools: ", "Include: "] // Tools and inclusions
                });
                break;
            case "Video Response":
                Object.assign(baseQuestion, {
                    options: [""] // Video prompt
                });
                break;
            case "Audio Recordings":
                Object.assign(baseQuestion, {
                    options: [""] // Recording instructions
                });
                break;
            case "Mind Maps":
                Object.assign(baseQuestion, {
                    options: [""] // Mind map instructions
                });
                break;
            case "Presentations":
                Object.assign(baseQuestion, {
                    options: [""] // Presentation requirements
                });
                break;
            default:
                break;
        }

        setNewQuestions([...newQuestions, baseQuestion]);
    };

    const handleSaveQuestion = (index) => {
        const question = newQuestions[index];

        // Basic validation
        if (!question.question || !question.score) {
            alert("Please fill out question text and score before saving.");
            return;
        }

        // Type-specific validation
        let isValid = true;
        let errorMessage = "";

        switch (question.type) {
            case "Multiple Choice (MCQ)":
                const emptyOptions = question.options.filter(opt => !opt.trim());
                if (emptyOptions.length > 0) {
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
                if (!question.options || question.options.length !== 2 ||
                    !Array.isArray(question.options[0]) ||
                    !Array.isArray(question.options[1])) {
                    isValid = false;
                    errorMessage = "Please provide both prompts and matches.";
                }
                if (!question.answer || question.answer.length === 0) {
                    isValid = false;
                    errorMessage = "Please provide matching pairs.";
                }
                break;
            case "Crosswords and Puzzles":
                if (!question.answer || Object.keys(question.options?.[0] || {}).length === 0) {
                    isValid = false;
                    errorMessage = "Please provide at least one clue and the final answer format.";
                }
                break;
            case "Image-Based Questions":
                if (!question.options?.[0]) {
                    isValid = false;
                    errorMessage = "Please provide an image URL and answer.";
                }
                break;
        }

        if (!isValid) {
            alert(errorMessage);
            return;
        }

        // Format the question according to type
        let savedQuestion = {
            type: question.type,
            question: question.question,
            score: parseFloat(question.score),
        };

        if (question.type === "Matching Pairs") {
            savedQuestion.options = [
                Array.isArray(question.options?.[0]) ? question.options[0] : [],
                Array.isArray(question.options?.[1]) ? question.options[1] : []
            ];
            savedQuestion.answer = question.answer;
        }

        // Add type-specific fields
        if (question.options) savedQuestion.options = question.options;
        if (question.answer) savedQuestion.answer = question.answer;

        setSavedQuestions((prevState) => [...prevState, savedQuestion]);

        // Reset the question form
        const updatedQuestions = [...newQuestions];
        updatedQuestions[index] = {
            type: question.type,
            question: "",
            score: "",
            ...(question.options && {
                options: Array.isArray(question.options)
                    ? question.options.map(() => "") :
                    question.type === "Matching Pairs" ? [[], []]
                        : question.type === "Crosswords and Puzzles"
                            ? {}
                            : ""
            }),
            ...(question.answer && { answer: "" }),
        };
        setNewQuestions(updatedQuestions);
    };

    const handleDeleteQuestion = (index) => {
        const updatedSavedQuestions = [...savedQuestions];
        updatedSavedQuestions.splice(index, 1);
        setSavedQuestions(updatedSavedQuestions);
    };

    const handleEditQuestion = (index) => {
        const questionToEdit = savedQuestions[index];

        if (questionToEdit.type === "Matching Pairs") {
            questionToEdit.options = [
                Array.isArray(questionToEdit.options?.[0]) ? questionToEdit.options[0] : [],
                Array.isArray(questionToEdit.options?.[1]) ? questionToEdit.options[1] : []
            ];
        }

        setNewQuestions([...newQuestions, { ...questionToEdit }]);
        handleDeleteQuestion(index);
    };

    const renderQuestionFields = (question, index) => {
        switch (question.type) {
            case "Multiple Choice (MCQ)":
                return (
                    <div>
                        <TextField label="Answer" value={question.answer || ""} onChange={(e) => handleQuestionChange(index, "answer", e.target.value)} fullWidth margin="normal" select>
                            {question.options?.map((opt, i) => {
                                const letter = String.fromCharCode(65 + i);
                                return (
                                    <MenuItem key={`answer-${i}`} value={`${letter}) ${opt}`}>
                                        {letter}) {opt}
                                    </MenuItem>
                                );
                            })}
                        </TextField>

                        {question.options?.map((option, optIndex) => (
                            <TextField key={`option-${optIndex}`} label={`Option ${String.fromCharCode(65 + optIndex)}`} value={`${String.fromCharCode(65 + optIndex)}) ${option}` || ""} onChange={(e) => handleArrayFieldChange(index, "options", optIndex, e.target.value)} fullWidth margin="normal"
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

            case "Fill in the Blanks":
            case "Short Answers":
                return (
                    <div>
                        <TextField label="Answer" value={question.answer || ""} onChange={(e) => handleQuestionChange(index, "answer", e.target.value)} fullWidth margin="normal" />
                    </div>
                );

            case "True/False":
                return (
                    <TextField select value={question.answer || ""} onChange={(e) => handleQuestionChange(index, "answer", e.target.value)} fullWidth margin="normal" >
                        <MenuItem>Select Answer</MenuItem>
                        <MenuItem value="A True">A True</MenuItem>
                        <MenuItem value="B False">B False</MenuItem>
                    </TextField>
                );

            case "Interactive Simulations":
                return (
                    <TextField label="Simulation Instructions" value={question.options?.[0] || ""} onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)} fullWidth margin="normal" multiline rows={3} />
                );

            case "Essay Questions":
                return (
                    <div>
                        <TextField label="Word Count" value={question.options?.[0] || ""} onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)} fullWidth margin="normal" />
                        {(Array.isArray(question.options?.[1]) ? question.options[1] : []).map((point, pointIndex) => (
                            <TextField
                                key={`point-${pointIndex}`}
                                label={`Key Point ${pointIndex + 1}`}
                                value={point || ""}
                                onChange={(e) => handleArrayFieldChange(index, "options", 1,
                                    (Array.isArray(question.options?.[1]) ? question.options[1] : []).map((p, i) => i === pointIndex ? e.target.value : p)
                                )}
                                fullWidth
                                margin="normal"
                            />
                        ))}
                        <Button
                            onClick={() => {
                                handleArrayFieldChange(index, "options", 1,
                                    [...(Array.isArray(question.options?.[1]) ? question.options[1] : []), ""]
                                )
                            }}
                            variant="contained"
                            color="primary"
                        >
                            Add Key Point
                        </Button>
                    </div>
                );

            case "Matching Pairs":
                return (
                    <div>
                        <Typography variant="h6">Prompts (Column A)</Typography>
                        {(question.options?.[0] || [])?.map((prompt, i) => (
                            <TextField
                                key={`prompt-${i}`}
                                label={`Prompt ${i + 1}`}
                                value={prompt || ""}
                                onChange={(e) => handleArrayFieldChange(index, "options", 0,
                                    question.options?.[0].map((p, idx) => idx === i ? e.target.value : p)
                                )}
                                fullWidth
                                margin="normal"
                            />
                        ))}
                        <Button onClick={() => handleArrayFieldChange(index, "options", 0, [...(question.options?.[0] || []), ""])} variant="contained" color="primary" style={{ marginBottom: "10px" }}>
                            Add Prompt
                        </Button>

                        <Typography variant="h6">Matches (Column B)</Typography>
                        {(question.options?.[1] || [])?.map((match, i) => (
                            <TextField
                                key={`match-${i}`}
                                label={`Match ${i + 1}`}
                                value={match || ""}
                                onChange={(e) => handleArrayFieldChange(index, "options", 1,
                                    question.options[1].map((m, idx) => idx === i ? e.target.value : m)
                                )}
                                fullWidth
                                margin="normal"
                            />
                        ))}
                        <Button onClick={() => handleArrayFieldChange(index, "options", 1, [...(question.options?.[1] || []), ""])} variant="contained" color="primary" style={{ marginBottom: "10px" }}>
                            Add Match
                        </Button>

                        <TextField label="Answer" value={question.answer || ""} onChange={(e) => handleQuestionChange(index, "answer", e.target.value)} fullWidth margin="normal" />
                    </div>
                );

            case "Image-Based Questions":
                return (
                    <div>
                        <TextField label="Image URL" value={question.options?.[0] || ""} onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)} fullWidth margin="normal" />
                        <TextField label="Image Description" value={question.options?.[1] || ""} onChange={(e) => handleArrayFieldChange(index, "options", 1, e.target.value)} fullWidth margin="normal" />
                    </div>
                );

            case "Crosswords and Puzzles":
                return (
                    <div>
                        {Object.entries(question.options?.[0] || {}).map(([clue, answer], clueIndex) => (
                            <div key={`clue-${clueIndex}`} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                <TextField
                                    label={`Clue ${clueIndex + 1}`}
                                    value={clue || ""}
                                    onChange={(e) => {
                                        const updatedOptions = { ...question.options?.[0] };
                                        delete updatedOptions[clue];
                                        updatedOptions[e.target.value] = answer;
                                        handleArrayFieldChange(index, "options", 0, updatedOptions);
                                    }}
                                    fullWidth
                                    margin="normal"
                                />
                                <TextField
                                    label="Answer"
                                    value={answer || ""}
                                    onChange={(e) => {
                                        const updatedOptions = { ...question.options?.[0] };
                                        updatedOptions[clue] = e.target.value;
                                        handleArrayFieldChange(index, "options", 0, updatedOptions);
                                    }}
                                    fullWidth
                                    margin="normal"
                                />
                            </div>
                        ))}
                        <Button
                            onClick={() => {
                                const updatedOptions = {
                                    ...question.options?.[0],
                                    [`New Clue ${Object.keys(question.options?.[0] || {}).length + 1}`]: ""
                                };
                                handleArrayFieldChange(index, "options", 0, updatedOptions);
                            }}
                            variant="contained"
                            color="primary"
                        >
                            Add Clue
                        </Button>
                        <TextField label="Final Answer Format" value={question.answer || ""} onChange={(e) => handleQuestionChange(index, "answer", e.target.value)} fullWidth margin="normal" helperText="Format as '1: ANSWER1, 2: ANSWER2' etc." style={{ marginTop: '15px' }} />
                    </div>
                );

            case "Peer Review":
                return (
                    <div>
                        <Typography variant="h6">Evaluation Criteria</Typography>
                        {Object.entries(question.options?.[0] || {}).map(([criterion, value], i) => (
                            <div key={`criterion-${i}`} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <TextField
                                    label="Criterion"
                                    value={criterion || ""}
                                    onChange={(e) => {
                                        const updatedOptions = { ...question.options?.[0] };
                                        delete updatedOptions[criterion];
                                        updatedOptions[e.target.value] = value;
                                        handleArrayFieldChange(index, "options", 0, updatedOptions);
                                    }}
                                    fullWidth
                                    margin="normal"
                                />
                                <TextField
                                    label="Value"
                                    value={value || ""}
                                    onChange={(e) => {
                                        const updatedOptions = { ...question.options?.[0] };
                                        updatedOptions[criterion] = e.target.value;
                                        handleArrayFieldChange(index, "options", 0, updatedOptions);
                                    }}
                                    fullWidth
                                    margin="normal"
                                />
                            </div>
                        ))}
                        <Button
                            onClick={() => {
                                const updatedOptions = { ...question.options?.[0], "New Criterion": "/10" };
                                handleArrayFieldChange(index, "options", 0, updatedOptions);
                            }}
                            variant="contained"
                            color="primary"
                        >
                            Add Criterion
                        </Button>
                    </div>
                );

            case "Project-Based":
                return (
                    <div>
                        <TextField label="Project Requirements" value={question.options?.[0] || ""} onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)} fullWidth margin="normal" multiline rows={3} />
                        <TextField label="Expected Deliverables" value={question.options?.[1] || ""} onChange={(e) => handleArrayFieldChange(index, "options", 1, e.target.value)} fullWidth margin="normal" multiline rows={3} />
                    </div>
                );

            case "Drag & Drop":
                return (
                    <div>
                        {Object.entries(question.options?.[0] || {}).map(([item, target], itemIndex) => (
                            <div key={`dragitem-${itemIndex}`} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                <TextField
                                    label={`Item ${itemIndex + 1}`}
                                    value={item || ""}
                                    onChange={(e) => {
                                        const updatedOptions = { ...question.options?.[0] };
                                        delete updatedOptions[item];
                                        updatedOptions[e.target.value] = target;
                                        handleArrayFieldChange(index, "options", 0, updatedOptions);
                                    }}
                                    fullWidth
                                    margin="normal"
                                />
                                <TextField
                                    label="Target"
                                    value={target || ""}
                                    onChange={(e) => {
                                        const updatedOptions = { ...question.options?.[0] };
                                        updatedOptions[item] = e.target.value;
                                        handleArrayFieldChange(index, "options", 0, updatedOptions);
                                    }}
                                    fullWidth
                                    margin="normal"
                                />
                            </div>
                        ))}
                        <Button
                            onClick={() => {
                                const updatedOptions = {
                                    ...question.options?.[0],
                                    [`Item ${Object.keys(question.options?.[0] || {}).length + 1}`]: ""
                                };
                                handleArrayFieldChange(index, "options", 0, updatedOptions);
                            }}
                            variant="contained"
                            color="primary"
                        >
                            Add Item
                        </Button>
                        <TextField label="Answers" value={question.answer || ""} onChange={(e) => handleQuestionChange(index, "answer", e.target.value)} fullWidth margin="normal" multiline rows={3} />
                    </div>
                );

            case "Role Play":
                return (
                    <div>
                        {Object.entries(question.options?.[0] || {}).map(([role, instructions], roleIndex) => (
                            <div key={`role-${roleIndex}`} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                <TextField
                                    label={`Role ${roleIndex + 1}`}
                                    value={role || ""}
                                    onChange={(e) => {
                                        const updatedOptions = { ...question.options?.[0] };
                                        delete updatedOptions[role];
                                        updatedOptions[e.target.value] = instructions;
                                        handleArrayFieldChange(index, "options", 0, updatedOptions);
                                    }}
                                    fullWidth
                                    margin="normal"
                                />
                                <TextField
                                    label="Instructions"
                                    value={instructions || ""}
                                    onChange={(e) => {
                                        const updatedOptions = { ...question.options?.[0] };
                                        updatedOptions[role] = e.target.value;
                                        handleArrayFieldChange(index, "options", 0, updatedOptions);
                                    }}
                                    fullWidth
                                    margin="normal"
                                />
                            </div>
                        ))}
                        <Button
                            onClick={() => {
                                const updatedOptions = {
                                    ...question.options?.[0],
                                    [`Role ${Object.keys(question.options?.[0] || {}).length + 1}`]: ""
                                };
                                handleArrayFieldChange(index, "options", 0, updatedOptions);
                            }}
                            variant="contained"
                            color="primary"
                        >
                            Add Role
                        </Button>
                    </div>
                );

            case "VR Assignments":
                return (
                    <div>
                        <TextField
                            label="VR Environment URL"
                            value={question.options?.[0] || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)}
                            fullWidth
                            margin="normal"
                        />
                        <TextField
                            label="Tasks(seperated by commas)"
                            value={question.options?.[1] || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 1, e.target.value)}
                            fullWidth
                            margin="normal"
                            multiline
                            rows={3}
                        />
                    </div>
                );

            case "Annotated Texts":
                return (
                    <div>
                        <TextField
                            label="Text URL"
                            value={question.options?.[0] || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)}
                            fullWidth
                            margin="normal"
                        />
                        <TextField
                            label="Annotation Instructions"
                            value={question.options?.[1] || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 1, e.target.value)}
                            fullWidth
                            margin="normal"
                            multiline
                            rows={3}
                        />
                    </div>
                );

            case "Debates":
                return (
                    <div>
                        <TextField
                            label="Pro Position"
                            value={question.options?.[0] || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)}
                            fullWidth
                            margin="normal"
                            multiline
                            rows={2}
                        />
                        <TextField
                            label="Con Position"
                            value={question.options?.[1] || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 1, e.target.value)}
                            fullWidth
                            margin="normal"
                            multiline
                            rows={2}
                        />
                    </div>
                );

            case "Data Analysis":
                return (
                    <div>
                        <TextField
                            label="Dataset URL"
                            value={question.options?.[0] || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)}
                            fullWidth
                            margin="normal"
                            multiline
                            rows={2}
                        />
                        <TextField
                            label="Analysis tools, extra information"
                            value={question.options?.[1] || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 1, e.target.value)}
                            fullWidth
                            margin="normal"
                            multiline
                            rows={3}
                        />
                    </div>
                );

            case "Interactive Diagrams":
                return (
                    <div>
                        <TextField
                            label="Diagram URL"
                            value={question.options?.[0] || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)}
                            fullWidth
                            margin="normal"
                        />
                        <TextField
                            label="Correct Labels/Answers"
                            value={question.answer || ""}
                            onChange={(e) => handleQuestionChange(index, "answer", e.target.value)}
                            fullWidth
                            margin="normal"
                            multiline
                            rows={3}
                        />
                    </div>
                );

            case "Survey-Based":
                return (
                    <div>
                        <TextField
                            label="Survey Questions (one per line)"
                            value={question.options?.[0] || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)}
                            fullWidth
                            margin="normal"
                            multiline
                            rows={4}
                        />
                    </div>
                );

            case "Interview Assignments":
                return (
                    <div>
                        <TextField
                            label="Required Questions (separated by commas)"
                            value={question.options?.[0] || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)}
                            fullWidth
                            margin="normal"
                            multiline
                            rows={3}
                        />
                    </div>
                );

            case "Lab Reports":
                return (
                    <div>
                        <TextField
                            label="Materials List"
                            value={question.options?.[0] || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)}
                            fullWidth
                            margin="normal"
                            multiline
                            rows={3}
                        />
                    </div>
                );

            case "Timeline Assignments":
                return (
                    <div>
                        <TextField
                            label="Tools"
                            value={question.options?.[0]?.replace("Tools: ", "") || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 0, `Tools: ${e.target.value}`)}
                            fullWidth
                            margin="normal"
                        />
                        <TextField
                            label="Include"
                            value={question.options?.[1]?.replace("Include: ", "") || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 1, `Include: ${e.target.value}`)}
                            fullWidth
                            margin="normal"
                        />
                    </div>
                );

            case "Presentations":
                return (
                    <div>
                        <TextField
                            label="Presentation Requirements"
                            value={question.options?.[0] || ""}
                            onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)}
                            fullWidth
                            margin="normal"
                            multiline
                            rows={4}
                        />
                    </div>
                );

            // Other question types with simpler implementations
            case "Public Speaking":
            case "Group Assignments":
            case "Mind Maps":
                return (
                    <TextField
                        label="Instructions"
                        value={question.options?.[0] || ""}
                        onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)}
                        fullWidth
                        margin="normal"
                        multiline
                        rows={3}
                    />
                );

            case "Video Response":
            case "Audio Recordings":
            case "Translation Assignments":
            case "Virtual Field Trips":
            case "Interactive Games":
                return (
                    <TextField
                        label="Media URL"
                        value={question.options?.[0] || ""}
                        onChange={(e) => handleArrayFieldChange(index, "options", 0, e.target.value)}
                        fullWidth
                        margin="normal"
                        multiline
                        rows={1}
                    />
                );

            case "Coding":
            case "Creative Writing":
            case "Reflective Journals":
            case "Cultural Analysis":
            case "Scenario-Based Assignment":
                return;

            default:
                return (
                    <div>
                        {question.options && Array.isArray(question.options) && question.options.map((option, optIndex) => (
                            <TextField
                                key={`option-${optIndex}`}
                                label={`Option ${optIndex + 1}`}
                                value={option || ""}
                                onChange={(e) => handleArrayFieldChange(index, "options", optIndex, e.target.value)}
                                fullWidth
                                margin="normal"
                            />
                        ))}
                        {question.answer && (
                            <TextField
                                label="Answer"
                                value={question.answer || ""}
                                onChange={(e) => handleQuestionChange(index, "answer", e.target.value)}
                                fullWidth
                                margin="normal"
                            />
                        )}
                    </div>
                );
        }
    };

    useEffect(() => {
        onQuestionChange(savedQuestions);
    }, [savedQuestions, onQuestionChange]);

    useEffect(() => {
        if (newQuestions.length === 0 && savedQuestions.length === 0) {
            questionLimits
                .filter(q => q.selected && q.count > 0)
                .forEach(limit => {
                    for (let i = 0; i < limit.count; i++) {
                        addMoreQuestion(limit.type);
                    }
                });
        }
    }, [questionLimits]);

    return (
        <div>
            <div className="my-5 ml-5">
                <Typography variant="h5">Manually Generated Questions</Typography>
            </div>

            <div className="mb-4">
                <FormControl fullWidth>
                    <InputLabel>Add New Question Type</InputLabel>
                    <Select value="" onChange={(e) => addMoreQuestion(e.target.value)} label="Add New Question Type">
                        {getAvailableQuestionTypes().map((type) => (
                            <MenuItem key={type} value={type} disabled={!canAddMoreOfType(type)}>
                                {type}
                                {!canAddMoreOfType(type) && " (Limit reached)"}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </div>

            {newQuestions.map((question, index) => (
                <div key={index} className="mb-6 p-4 border rounded">
                    <Typography variant="h6">{question.type}</Typography>

                    <TextField
                        label="Question Text"
                        value={question.question || ""}
                        onChange={(e) => handleQuestionChange(index, "question", e.target.value)}
                        fullWidth
                        margin="normal"
                        multiline
                        rows={2}
                    />

                    <TextField
                        label="Score"
                        type="number"
                        value={question.score || ""}
                        onChange={(e) => handleQuestionChange(index, "score", e.target.value)}
                        fullWidth
                        margin="normal"
                        InputProps={{ inputProps: { step: "0.01", min: "0" } }}
                        helperText="You can use decimal values (e.g., 3.33)"
                    />

                    {renderQuestionFields(question, index)}

                    <Button onClick={() => handleSaveQuestion(index)} variant="contained" color="primary" style={{ marginTop: "10px" }}>
                        Save Question
                    </Button>
                </div>
            ))}

            <div className="mt-8">
                <Typography variant="h5">Saved Questions</Typography>
                {savedQuestions.length === 0 ? (
                    <Typography variant="body1" className="mt-2">No questions saved yet.</Typography>
                ) : (
                    savedQuestions.map((savedQuestion, index) => (
                        <div key={index} className="mb-4 p-4 bg-gray-50 rounded">
                            <Typography variant="subtitle1">
                                {index + 1}. {savedQuestion.question} ({savedQuestion.type})
                            </Typography>
                            <Typography variant="body2" className="mt-1">
                                Score: {savedQuestion.score}
                            </Typography>
                            <div className="mt-2">
                                <Button onClick={() => handleEditQuestion(index)} variant="contained" color="secondary" size="small">
                                    Edit
                                </Button>
                                <Button onClick={() => handleDeleteQuestion(index)} variant="outlined" color="error" size="small" style={{ marginLeft: "10px" }}>
                                    Delete
                                </Button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ManualQuestionEntry;