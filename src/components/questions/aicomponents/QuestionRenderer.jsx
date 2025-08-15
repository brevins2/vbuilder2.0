import React from "react";
import { Typography, Card, Button } from "@mui/material";

export const renderQuestionContent = (q) => {
    console.log(q)
    return (
        <Card className="p-4 mb-3" key={q.number}>
            <Typography variant="h6">
                {q.number}. {q.question} <small>(Score: {q.score})</small>
            </Typography>

            {q.instructions && (
                <Typography className="mt-2 italic text-gray-600">
                    <strong>Instructions:</strong> {q.instructions}
                </Typography>
            )}

            {/* Special handling for Image-Based Questions */}
            {q.type === "Image-Based Questions" && q.imageDescription && (
                <div className="mt-4">
                    <Typography className="font-medium mb-2">Image Description:</Typography>
                    <div className="bg-gray-100 p-4 rounded">
                        <Typography className="italic">{q.imageDescription}</Typography>
                        <Typography variant="caption" className="block mt-2">
                            [AI will generate an image based on this description]
                        </Typography>
                    </div>
                </div>
            )}

            {/* Special handling for Matching Pairs */}
            {q.type === "Matching Pairs" && Array.isArray(q.options) && q.options.length === 2 && (
                <div className="mt-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Typography className="font-medium mb-2">Column A</Typography>
                            <ul className="space-y-2">
                                {q.options[0].map((item, idx) => (
                                    <li key={`left-${idx}`} className="p-2 border rounded">
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <Typography className="font-medium mb-2">Column B</Typography>
                            <ul className="space-y-2">
                                {q.options[1].map((item, idx) => (
                                    <li key={`right-${idx}`} className="p-2 border rounded">
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {q.type === "Drag & Drop" && Array.isArray(q.options) && q.options.length === 2 && (
                <div className="mt-4">
                    <div className="grid grid-cols-2 gap-4">
                        {/* Items Column */}
                        <div>
                            <Typography className="font-medium mb-2">Options:</Typography>
                            <div className="space-y-2 mt-1">
                                {q.options[0]?.map((item, idx) => (
                                    <div key={`item-${idx}`} className="p-3 border rounded bg-blue-50">
                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Descriptions Column */}
                        <div>
                            <Typography className="font-medium mb-2">Drops:</Typography>
                            <div className="space-y-2 mt-2">
                                {q.options[1]?.map((zone, idx) => (
                                    <div key={`desc-${idx}`} className="p-3 border border-dashed rounded bg-gray-50">
                                        <Typography variant="subtitle2">{zone.label}</Typography>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Correct Matches (shown by default) */}
                    <div className="mt-4">
                        <Typography className="font-medium text-green-600">
                            <strong>Correct Matches:</strong>
                        </Typography>
                        <div className="bg-gray-100 p-3 rounded mt-1">
                            {typeof q.answer === 'string' ? (
                                // Handle stringified JSON answer
                                Object.entries(JSON.parse(q.answer)).map(([item, zoneId]) => {
                                    console.log(q.answer)
                                    const zone = q.options[1]?.find(z => z.id === zoneId);
                                    return (
                                        <Typography key={`match-${item}`} className="text-sm">
                                            <strong>{item}</strong> → {zone?.label || zoneId}
                                        </Typography>
                                    );
                                })
                            ) : (
                                // Handle regular object answer
                                Object.entries(q.answer).map(([item, zoneId]) => {
                                    const zone = q.options[1]?.find(z => z.id === zoneId);
                                    return (
                                        <Typography key={`match-${item}`} className="text-sm">
                                            <strong>{item}</strong> → {zone?.label || zoneId}
                                        </Typography>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Crossword Question Display */}
            {q.type === "Crosswords" && (
                <div className="mt-4">
                    {/* Display clues */}
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Clues:
                    </Typography>
                    <ul className="list-disc pl-5 space-y-2">
                        {Object.entries(q.clues || q.options?.[0] || {}).map(([number, clue], idx) => {
                            const clueText = typeof clue === 'string' ?
                                clue.includes('.') ? clue.split('.').slice(1).join('.').trim() : clue
                                : clue;
                            return (
                                <li key={`clue-${idx}`}>
                                    <Typography>
                                        <strong>{number}.</strong> {clueText}
                                    </Typography>
                                </li>
                            );
                        })}
                    </ul>

                    {/* Answer key (collapsible) */}
                    <details className="mt-4">
                        <summary className="font-medium text-blue-600 cursor-pointer">
                            Show Answer Key
                        </summary>
                        <div className="bg-gray-100 p-3 rounded mt-1">
                            {typeof q.answer === 'string' ? (
                                // Handle string answer format "1: PARIS, 2: JUPITER"
                                q.answer.split(',').map((pair, idx) => {
                                    const [number, answer] = pair.split(':').map(s => s.trim());
                                    return (
                                        <Typography key={`answer-${idx}`} className="text-sm">
                                            <strong>{number}:</strong> {answer}
                                        </Typography>
                                    );
                                })
                            ) : (
                                // Handle object answer format (if provided)
                                Object.entries(q.answer || {}).map(([number, answer], idx) => (
                                    <Typography key={`answer-${idx}`} className="text-sm">
                                        <strong>{number}:</strong> {answer}
                                    </Typography>
                                ))
                            )}
                        </div>
                    </details>
                </div>
            )}

            {/* Video Response Question */}
            {q.type === "Video Response" && (
                <div className="mt-4">
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Video Content:
                    </Typography>
                    {q.options?.[0] && (
                        <div className="mb-4">
                            <video controls width="100%" height="315" className="rounded-lg shadow-md">
                                <source src={q.options[0]} type="video/mp4" />
                                <track kind="captions" srcLang="en" label="English" default />
                                Your browser does not support the video tag.
                            </video>
                        </div>
                    )}
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Questions:
                    </Typography>
                    <ul className="list-disc pl-5 space-y-2">
                        {q.question.split('?').filter(Boolean).map((question, idx) => (
                            <li key={`video-q-${idx}`}>
                                <Typography>{question.trim()}?</Typography>
                                <textarea
                                    className="w-full mt-2 p-2 border rounded"
                                    rows={3}
                                    placeholder="Your response..."
                                />
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Audio Recordings Question */}
            {q.type === "Audio Recordings" && (
                <div className="mt-4">
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Audio Content:
                    </Typography>
                    {q.options?.[0] && (
                        <div className="mb-4">
                            <audio controls className="w-full">
                                <source src={q.options[0]} type="audio/mpeg" />
                                Your browser does not support the audio element.
                            </audio>
                        </div>
                    )}
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Questions:
                    </Typography>
                    <ul className="list-disc pl-5 space-y-2">
                        {q.question.split('?').filter(Boolean).map((question, idx) => (
                            <li key={`audio-q-${idx}`}>
                                <Typography>{question.trim()}?</Typography>
                                <textarea
                                    className="w-full mt-2 p-2 border rounded"
                                    rows={3}
                                    placeholder="Your response..."
                                />
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Coding Question */}
            {q.type === "Coding" && (
                <div className="mt-4">
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Coding Problem:
                    </Typography>
                    <div className="bg-gray-100 p-4 rounded mb-4">
                        <Typography>{q.question}</Typography>
                    </div>
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Code Editor:
                    </Typography>
                    <textarea
                        className="w-full h-64 p-3 font-mono text-sm border rounded bg-gray-50"
                        placeholder="Write your code here..."
                    />
                    <Typography variant="subtitle1" className="font-medium mt-4 mb-2">
                        Expected Output:
                    </Typography>
                    <div className="bg-gray-100 p-3 rounded">
                        <Typography>{q.answer || "Will be evaluated based on correctness"}</Typography>
                    </div>
                </div>
            )}

            {/* Group Assignments */}
            {q.type === "Group Assignments" && (
                <div className="mt-4">
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Group Project:
                    </Typography>
                    <div className="bg-gray-100 p-4 rounded mb-4">
                        <Typography>{q.question}</Typography>
                    </div>
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Deliverables:
                    </Typography>
                    <ul className="list-disc pl-5 space-y-1 mb-4">
                        {q.deliverables?.map((item, idx) => (
                            <li key={`deliverable-${idx}`}>
                                <Typography>{item}</Typography>
                            </li>
                        ))}
                    </ul>
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Grading Criteria:
                    </Typography>
                    <div className="bg-gray-100 p-3 rounded">
                        <Typography>{q.criteria || "Will be evaluated based on completeness and quality"}</Typography>
                    </div>
                </div>
            )}

            {/* Role Play */}
            {q.type === "Role Play" && (
                <div className="mt-4">
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Scenario:
                    </Typography>
                    <div className="bg-gray-100 p-4 rounded mb-4">
                        <Typography>{q.question}</Typography>
                    </div>
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Roles:
                    </Typography>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        {q.options?.map((role, idx) => (
                            <div key={`role-${idx}`} className="border rounded p-3 bg-blue-50">
                                <Typography variant="subtitle2" className="font-bold">
                                    {role.name}
                                </Typography>
                                <ul className="list-disc pl-5 mt-1">
                                    {role.responsibilities?.map((resp, i) => (
                                        <li key={`resp-${i}`}>
                                            <Typography variant="body2">{resp}</Typography>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* VR Assignments */}
            {q.type === "VR Assignments" && (
                <div className="mt-4">
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        VR Environment:
                    </Typography>
                    {q.options?.[0] && (
                        <div className="mb-4 p-4 bg-gray-100 rounded text-center">
                            <Typography>[VR Environment would load here]</Typography>
                            <Typography variant="caption" className="block mt-2">
                                Link: {q.options[0]}
                            </Typography>
                        </div>
                    )}
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Tasks:
                    </Typography>
                    <ul className="list-disc pl-5 space-y-2">
                        {q.options?.[1]?.tasks?.map((task, idx) => (
                            <li key={`vr-task-${idx}`}>
                                <Typography>{task}</Typography>
                                <textarea
                                    className="w-full mt-2 p-2 border rounded"
                                    rows={2}
                                    placeholder="Your response..."
                                />
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Annotated Texts */}
            {q.type === "Annotated Texts" && (
                <div className="mt-4">
                    <Typography variant="subtitle1" className="font-medium mb-2">
                        Text Passage:
                    </Typography>
                    {q.options?.[0] && (
                        <div className="mb-4 p-4 bg-gray-100 rounded">
                            <Typography>[Text content would appear here]</Typography>
                            <Typography variant="caption" className="block mt-2">
                                Source: {q.options[0]}
                            </Typography>
                        </div>
                    )}
                </div>
            )}

            {/* Handling for regular options (Multiple Choice, etc.) */}
            {Array.isArray(q.options) && q.type === "Multiple Choice (MCQ)" && q.type === 'True/False' && (
                <>
                    <Typography className="mt-2 font-medium">Options:</Typography>
                    <ul className="ml-4 mt-1 list-disc">
                        {q.options.map((opt, idx) => (
                            <li key={idx}>{opt}</li>
                        ))}
                    </ul>
                </>
            )}

            {/* Answer section */}
            {q.answer && q.type !== 'Drag & Drop' && q.type !== "Crosswords" && (
                <div className="mt-4">
                    <Typography className="font-medium text-green-600">
                        <strong>Correct {typeof q.answer === 'object' ? 'Matches' : 'Answer'}:</strong>
                    </Typography>
                    <div className="bg-gray-100 p-3 rounded mt-1">
                        {typeof q.answer === 'string' ? (
                            q.answer.split(',').map((pair, idx) => (
                                <Typography key={`pair-${idx}`} className="text-sm">
                                    {pair.trim()}
                                </Typography>
                            ))
                        ) : (
                            // For object answers (Drag & Drop format)
                            Object.entries(q.answer).map(([item, zoneId]) => {
                                const zone = q.options?.[1]?.find(z => z.id === zoneId) ||
                                    q.dropZones?.find(z => z.id === zoneId);
                                return (
                                    <Typography key={`match-${item}`} className="text-sm">
                                        {item} → {zone?.label || zoneId}
                                    </Typography>
                                );
                            })
                        )}
                    </div>
                </div>
            )}

            {q.answer && q.type !== "Matching Pairs" && q.type !== 'Drag & Drop' && q.type !== "Crosswords" && (
                <div className="mt-4">
                    <Typography className="font-medium text-green-600">
                        <strong>Model Answer:</strong>
                    </Typography>
                    <div className="bg-gray-100 p-3 rounded mt-1">
                        <Typography>{q.answer}</Typography>
                    </div>
                </div>
            )}
        </Card>
    );
}