import React, { useState, useMemo, useCallback } from "react";
import { Button, Typography, Card, FormControl, InputLabel, Select, MenuItem, CircularProgress, Alert, Snackbar } from "@mui/material";
import axios from "axios";
import { questionTypeInstructions } from "./aicomponents/QuestionInstructions";
import { exampleQuestions } from "./aicomponents/ExampleQuestions";
import { renderQuestionContent } from "./aicomponents/QuestionRenderer";

const AigeneratedQuestions = ({
    questionTitle,
    questionLimits,
    totalMarks,
    onQuestionChange,
    subject,
}) => {
    const [generatedQuestions, setGeneratedQuestions] = useState([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [language, setLanguage] = useState("English");
    const [error, setError] = useState(null);

    const selectedTypes = useMemo(
        () => questionLimits.filter((q) => q.selected && q.count > 0),
        [questionLimits]
    );

    const generateAIPrompt = useCallback(() => {
        const aiQuestionTypes = selectedTypes.reduce((acc, cur) => {
            acc[cur.type] = cur.count;
            return acc;
        }, {});

        const questionTypePrompts = Object.entries(aiQuestionTypes)
            .map(([type, count]) => {
                return `${count} ${type} questions. ${questionTypeInstructions[type] || ""}`;
            })
            .join("\n");

        const exampleQuestionsList = Object.keys(aiQuestionTypes)
            .map((type) => exampleQuestions[type] || "")
            .join(",\n");

        return `Create an assessment titled "${questionTitle}" translated into ${language} about ${subject} with questions marks distributed well according to the type total upto ${totalMarks} marks.

Please generate the following questions:
${questionTypePrompts}

Key requirements:
1. Every question must have these fields:
   - type: The question type
   - question: The question text
   - score: The point value
   - instructions: Clear directions for answering
   - Add any type-specific fields (options, rubric, etc.)

2. Format all questions consistently using the examples below.

3. For all question types, use "question" as the key for the main prompt (not "task" or other variants).

Example formats:
${exampleQuestionsList}

Output must be valid JSON with all questions in the "questions" array.`;
    }, [selectedTypes, questionTitle, language, subject, totalMarks]);

    const generateQuestions = async () => {
        try {
            if (!questionTitle) throw new Error("Please provide a question title.");
            if (selectedTypes.length === 0) throw new Error("No question types selected.");

            const totalQuestions = selectedTypes.reduce((acc, cur) => acc + cur.count, 0);
            if (totalQuestions === 0) throw new Error("Please select at least one question type with count > 0.");

            setIsGenerating(true);
            setGeneratedQuestions([]);
            setError(null);

            const apiKey = import.meta.env.VITE_OPENAI_KEY;
            if (!apiKey) throw new Error("OpenAI API key is missing.");

            const prompt = generateAIPrompt();

            const { data } = await axios.post(
                "https://api.openai.com/v1/chat/completions",
                {
                    model: "gpt-4-turbo-preview",
                    messages: [
                        {
                            role: "system",
                            content: "You are an expert assessment creator. Format all responses as valid JSON with consistent field names."
                        },
                        {
                            role: "user",
                            content: prompt,
                        },
                    ],
                    response_format: { type: "json_object" },
                    max_tokens: 3000,
                    temperature: 0.7,
                },
                {
                    headers: {
                        Authorization: `Bearer ${apiKey}`,
                        "Content-Type": "application/json",
                    },
                    timeout: 100000,
                }
            );

            if (!data?.choices?.[0]?.message?.content) {
                throw new Error("Empty response from OpenAI API");
            }

            const raw = data.choices[0].message.content;
            const jsonMatch = raw.match(/```json\s*([\s\S]*?)\s*```/) || raw.match(/{[\s\S]*}/);

            if (!jsonMatch) throw new Error("No valid JSON found in response");

            let json;
            try {
                json = JSON.parse(jsonMatch[0].startsWith("{") ? jsonMatch[0] : jsonMatch[1]);
            } catch (parseError) {
                throw new Error(`Failed to parse JSON: ${parseError.message}`);
            }

            if (!json?.questions || !Array.isArray(json.questions)) {
                throw new Error("Response must contain a 'questions' array");
            }

            const validatedQuestions = json.questions.map((q, i) => {
                if (!q.question) throw new Error(`Question ${i + 1} missing 'question' field`);
                if (!q.score) throw new Error(`Question ${i + 1} missing 'score' field`);
                return { ...q, number: i + 1 };
            });

            setGeneratedQuestions(validatedQuestions);
            onQuestionChange(validatedQuestions);
        } catch (error) {
            console.error("Error generating questions:", error);
            setError(error.message || "Failed to generate questions. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleCloseError = () => setError(null);

    return (
        <div className="space-y-4">
            <Snackbar open={!!error} autoHideDuration={6000} onClose={handleCloseError}>
                <Alert onClose={handleCloseError} severity="error">{error}</Alert>
            </Snackbar>

            <div className="my-5 ml-5">
                <Typography variant="h5">AI Generated Questions</Typography>
                <Typography variant="subtitle1">Assessment Title: {questionTitle}</Typography>
                <Typography variant="subtitle1">Subject: {subject}</Typography>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-6 gap-4 px-4 mb-4">
                {selectedTypes.map((qn) => (
                    <Card key={qn.type} className="p-4">
                        {qn.type}: <b>{qn.count}</b>
                    </Card>
                ))}
            </div>

            <div className="grid gap-2 grid-cols-1 md:grid-cols-2 items-baseline px-4">
                <FormControl fullWidth>
                    <InputLabel>Language</InputLabel>
                    <Select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        label="Language"
                    >
                        {["English", "Kiswahili", "Malay", "Indonesian", "Filipino", "Vietnamese", "Burmese", "Thai", "Nepali", "Khmer", "Mandarin", "Bangladesh"].map((lang) => (
                            <MenuItem key={lang} value={lang}>{lang}</MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <Button
                    variant="contained"
                    color="primary"
                    onClick={generateQuestions}
                    disabled={isGenerating || selectedTypes.length === 0}
                    startIcon={isGenerating ? <CircularProgress size={20} /> : null}
                >
                    {isGenerating ? "Generating..." : "Generate Questions"}
                </Button>
            </div>

            <div className="px-4">
                {generatedQuestions.length > 0 ? (
                    generatedQuestions.map(renderQuestionContent)
                ) : isGenerating ? (
                    <div className="text-center py-8">
                        <CircularProgress />
                        <Typography className="mt-4">Generating questions...</Typography>
                    </div>
                ) : (
                    <Typography className="text-center py-8 text-gray-500">
                        No questions generated yet. Select question types and click "Generate Questions".
                    </Typography>
                )}
            </div>
        </div>
    );
};

export default AigeneratedQuestions;