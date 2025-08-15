import React from 'react';
import { exampleQuestions } from '@/components/questions/aicomponents/ExampleQuestions';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CopyIcon } from '@radix-ui/react-icons';

const parseCustomJSON = (str) => {
    try {
        // First try direct parsing
        return JSON.parse(str);
    } catch (e) {
        try {
            let fixedStr = str
                .replace(/\n/g, '')
                .replace(/\\"/g, '"')
                .replace(/'/g, '"')      // Replace single quotes with double
                .replace(/([{,]\s*)([a-zA-Z0-9_]+)(\s*:)/g, '$1"$2"$3') // Add quotes around property names
                .replace(/,\s*}/g, '}')  // Remove trailing commas
                .replace(/,\s*]/g, ']')  // Remove trailing commas
                .replace(/:\s*([a-zA-Z_][a-zA-Z0-9_]*)(?=\s*[,}])/g, ':"$1"') // Fix unquoted string values
                .replace(/""/g, '"');   // Fix double quotes

            // Special handling for stringified objects in answers
            if (fixedStr.includes('"answer": "{') || fixedStr.includes('"answer":"{')) {
                fixedStr = fixedStr.replace(/"answer":\s*"({.*?})"/g, (match, p1) => {
                    return `"answer": ${p1.replace(/\\"/g, '"')}`;
                });
            }

            return JSON.parse(fixedStr);
        } catch (e) {
            console.error('Failed to parse:', str, e);
            return {
                error: `Parse error: ${e.message}`,
                rawContent: str
            };
        }
    }
};

const renderSpecialContent = (example) => {
    try {
        switch (example.type) {
            case 'Drag & Drop':
                if (!Array.isArray(example.options)) {
                    return <div className="text-red-500">Invalid Drag & Drop options format</div>;
                }

                return (
                    <>
                        <div className="space-y-2">
                            <h3 className="font-medium">Drag Items</h3>
                            <div className="bg-muted/50 p-4 rounded-md">
                                <ul className="list-disc pl-5">
                                    {Array.isArray(example.options[0]) && example.options[0].map((item, i) => (
                                        <li key={i}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <h3 className="font-medium">Drop Zones</h3>
                            <div className="bg-muted/50 p-4 rounded-md">
                                <ul className="list-disc pl-5">
                                    {Array.isArray(example.options[1]) && example.options[1].map((zone, i) => (
                                        <li key={i}>
                                            <span className="font-medium">{zone?.id || `Zone ${i + 1}`}:</span> {zone?.label || ''}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        {example.answer && (
                            <div className="space-y-2">
                                <h3 className="font-medium">Correct Answers</h3>
                                <div className="bg-muted/50 p-4 rounded-md">
                                    {typeof example.answer === 'string' ? (
                                        <p className="text-red-500">{typeof example.answer}</p>
                                    ) : (
                                        <div className="grid gap-2">
                                            {Object.entries(example.answer).map(([key, value]) => (
                                                <div key={key} className="flex gap-2">
                                                    <span className="font-medium">{key}:</span>
                                                    <span>{value}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                );

            case 'Annotated Texts':
                // Ensure options exist
                if (!Array.isArray(example.options)) {
                    return <div className="text-red-500">Invalid Annotated Texts options format</div>;
                }

                return (
                    <div className="space-y-2">
                        <h3 className="font-medium">Text & Annotations</h3>
                        <div className="bg-muted/50 p-4 rounded-md">
                            <p className="mb-2">
                                <a href={example.options[0]} className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                                    {example.options[0]}
                                </a>
                            </p>
                            {Array.isArray(example.options[1]) ? (
                                <ul className="list-disc pl-5">
                                    {example.options[1].map((annotation, i) => (
                                        <li key={i}>
                                            <span className="font-medium">{annotation?.theory || 'Theory'}:</span> {annotation?.comment || ''}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p>No annotations defined</p>
                            )}
                        </div>
                    </div>
                );

            default:
                return
        }
    } catch (error) {
        console.error('Error rendering special content:', error);
        return <div className="text-red-500">Error rendering this content</div>;
    }
};

const QuestionExamplesPage = () => {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight mb-2">Question Type Examples</h1>
                <p className="text-muted-foreground max-w-3xl mx-auto">
                    Explore our comprehensive collection of question examples to enhance your assessments.
                    Each example includes structure, scoring, and implementation details.
                </p>
            </div>

            <Tabs defaultValue={Object.keys(exampleQuestions)[0]} className="w-full">
                <div className="flex flex-col md:flex-row gap-6">
                    <div className="w-full md:w-64 shrink-0">
                        <ScrollArea className="h-[calc(100vh-180px)] pr-4">
                            <TabsList className="flex flex-col h-auto p-2 bg-transparent">
                                {Object.keys(exampleQuestions).map((type) => (
                                    <TabsTrigger key={type} value={type} className="justify-start py-3 px-4 mb-1 data-[state=active]:bg-primary/10">
                                        {type}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </ScrollArea>
                    </div>

                    <div className="flex-1">
                        {Object.entries(exampleQuestions).map(([type, jsonStr]) => {
                            const example = parseCustomJSON(jsonStr);

                            return (
                                <TabsContent key={type} value={type} className="mt-0">
                                    <Card>
                                        <CardHeader>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <CardTitle className="text-2xl">{type}</CardTitle>
                                                    <div className="mt-2 flex flex-wrap gap-2">
                                                        <Badge variant="secondary">Score: {example.score}</Badge>
                                                        {example.maxWords && (
                                                            <Badge variant="outline">Max words: {example.maxWords}</Badge>
                                                        )}
                                                    </div>
                                                </div>
                                                <Button variant="ghost" size="icon" onClick={() => navigator.clipboard.writeText(jsonStr)}>
                                                    <CopyIcon className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </CardHeader>

                                        <CardContent className="space-y-6">
                                            {example.error ? (
                                                <>
                                                    <div className="bg-red-50 p-4 rounded-md text-red-600">
                                                        {example.error}
                                                    </div>
                                                    <div className="bg-muted/50 p-4 rounded-md">
                                                        <pre className="whitespace-pre-wrap text-sm">{example.rawContent}</pre>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="space-y-2">
                                                        <h3 className="font-medium">Question</h3>
                                                        <div className="bg-muted/50 p-4 rounded-md">
                                                            <p className="whitespace-pre-wrap">{example.question}</p>
                                                        </div>
                                                    </div>

                                                    {/* {example.instructions && (
                                                    <div className="space-y-2">
                                                        <h3 className="font-medium">Instructions</h3>
                                                        <p className="text-muted-foreground">{example.instructions}</p>
                                                    </div>
                                                )} */}

                                                    {/* Special case handling */}
                                                    {['Drag & Drop', 'VR Assignments', 'Annotated Texts'].includes(example.type) ? (
                                                        renderSpecialContent(example)
                                                    ) : example.options ? (
                                                        <div className="space-y-2">
                                                            <h3 className="font-medium">
                                                                {Array.isArray(example.options[0]) ? 'Options' : 'Additional Information'}
                                                            </h3>
                                                            <div className="bg-muted/50 p-4 rounded-md">
                                                                {Array.isArray(example.options) ? (
                                                                    <ul className="list-disc pl-5 space-y-1">
                                                                        {example.options.map((opt, i) => (
                                                                            <li key={i}>
                                                                                {Array.isArray(opt) ? (
                                                                                    <ul className="list-disc pl-5 mt-1 space-y-1">
                                                                                        {opt.map((subOpt, j) => (
                                                                                            <li key={j}>{subOpt}</li>
                                                                                        ))}
                                                                                    </ul>
                                                                                ) : (
                                                                                    typeof opt === 'object' ? (
                                                                                        <div className="mt-2">
                                                                                            {Object.entries(opt).map(([key, value]) => (
                                                                                                <div key={key} className="flex gap-2">
                                                                                                    <span className="font-medium">{key}:</span>
                                                                                                    <span>{value}</span>
                                                                                                </div>
                                                                                            ))}
                                                                                        </div>
                                                                                    ) : (
                                                                                        opt
                                                                                    )
                                                                                )}
                                                                            </li>
                                                                        ))}
                                                                    </ul>
                                                                ) : (
                                                                    <p>{example.options}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ) : null}

                                                    {example.answer && example.type !== 'Drag & Drop' && (
                                                        <div className="space-y-2">
                                                            <h3 className="font-medium">Expected Answer</h3>
                                                            <div className="bg-muted/50 p-4 rounded-md">
                                                                {typeof example.answer === 'string' && example.answer.trim().startsWith('{') ? (
                                                                    <div className="grid gap-2">
                                                                        {Object.entries(JSON.parse(example.answer)).map(([key, value]) => (
                                                                            <div key={key} className="flex gap-2">
                                                                                <span className="font-medium">{key}:</span>
                                                                                <span>{value}</span>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                ) : (
                                                                    <p className="whitespace-pre-wrap text-green-600 font-bold">{example.answer}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </CardContent>

                                        <CardFooter className="flex justify-between border-t pt-4">
                                            <div className="text-sm text-muted-foreground">
                                                Use this example as a template for your assessments
                                            </div>
                                            <Button variant="outline" onClick={() => navigator.clipboard.writeText(jsonStr)}>
                                                Copy JSON
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                </TabsContent>
                            );
                        })}
                    </div>
                </div>
            </Tabs>
        </div>
    );
};

export default QuestionExamplesPage;