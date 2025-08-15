import { Card, Typography, Box, List, ListItem, ListItemText, Divider, Chip, Button } from '@mui/material';

const QuestionRenderer = ({ question, index }) => {
    const renderAnswerSection = () => {
        if (!question.answer) return null;

        switch (question.type) {
            case 'Matching Pairs':
                return (
                    <>
                        <Typography variant="subtitle1" className="font-semibold text-lg mt-4">
                            Correct Pairs:
                        </Typography>
                        <Box className="ml-4 mt-2 bg-green-50 p-3 rounded">
                            {typeof question.answer === 'string' ? (
                                question.answer.split(',').map((pair, idx) => (
                                    <Typography key={idx} className="text-green-700">
                                        <span className="font-bold">{pair.trim()}</span>
                                    </Typography>
                                ))
                            ) : (
                                Object.entries(question.answer).map(([item, match]) => (
                                    <Typography key={item} className="text-green-700">
                                        <span className="font-bold">{item}</span> → {match}
                                    </Typography>
                                ))
                            )}
                        </Box>
                    </>
                );

            case 'Drag & Drop':
                return (
                    <>
                        <Typography variant="subtitle1" className="font-semibold text-lg mt-4">
                            Correct Matches:
                        </Typography>
                        <Box className="ml-4 mt-2 bg-green-50 p-3 rounded">
                            {/* {Object.entries(JSON.parse(question.answer)).map(([item, zoneId]) => {
                                const zone = question.options[1]?.find(z => z.id === zoneId);
                                return (
                                    <Typography key={item} className="text-green-700">
                                        <span className="font-bold">{item}</span> → {zone?.label || zoneId}
                                    </Typography>
                                );
                            })} */}

                            <Typography className="text-green-700">
                                <span className="font-bold">{question.answer}</span>
                            </Typography>
                        </Box>
                    </>
                );

            default:
                return (
                    <Typography variant="subtitle1" className="text-green-700 mt-4">
                        <span className="font-semibold">Correct Answer:</span> {question.answer}
                    </Typography>
                );
        }
    };

    const renderQuestionSpecificContent = () => {
        switch (question.type) {
            case 'Multiple Choice (MCQ)':
                return (
                    <List className="pl-4">
                        {question.options?.map((option, idx) => (
                            <ListItem key={idx} className="py-1">
                                <ListItemText primary={option} className="text-gray-700" />
                            </ListItem>
                        ))}
                    </List>
                );

            case 'True/False':
                return (
                    <List className="pl-4">
                        <ListItem className="py-1">
                            <ListItemText primary={'A. True'} className="text-gray-700" />
                        </ListItem>
                        <ListItem className="py-1">
                            <ListItemText primary={'B. False'} className="text-gray-700" />
                        </ListItem>
                    </List>
                );

            case 'Matching Pairs':
                return (
                    <Box className="grid grid-cols-2 gap-8 mt-4">
                        <Box>
                            <Typography variant="subtitle1" className="font-bold mb-2">
                                Column A
                            </Typography>
                            <List dense>
                                {question.options[0].map((item, idx) => (
                                    <ListItem key={`left-${idx}`} className="border rounded mb-2">
                                        <ListItemText primary={item} className="text-gray-700" />
                                    </ListItem>
                                ))}
                            </List>
                        </Box>
                        <Box>
                            <Typography variant="subtitle1" className="font-bold mb-2">
                                Column B
                            </Typography>
                            <List dense>
                                {question.options[1].map((item, idx) => (
                                    <ListItem key={`right-${idx}`} className="border rounded mb-2">
                                        <ListItemText primary={item} className="text-gray-700" />
                                    </ListItem>
                                ))}
                            </List>
                        </Box>
                    </Box>
                );

            case 'Drag & Drop':
                return (
                    <Box className="grid grid-cols-2 gap-4 mt-4">
                        <Box>
                            <Typography variant="subtitle1" className="font-bold mb-2">
                                Items to Match:
                            </Typography>
                            <Box className="space-y-2">
                                {question?.options.length > 0 ?
                                    question?.options?.map((q, idx) => (
                                        <div key={idx}>
                                            <Typography variant="subtitle2" className="font-bold mt-4 mb-2">
                                                {Object.keys(q)[0]}
                                            </Typography>

                                            {Object.values(q)[0]?.split(', ')?.map((x, i) => (
                                                <ListItem key={i}>
                                                    <ListItemText primary={`• ${x.trim()}`} />
                                                </ListItem>
                                            ))}
                                        </div>
                                    )) :
                                    <Typography variant="subtitle2" className="italic text-gray-500 pl-4">
                                        No items to match, go to edit question to add items.
                                    </Typography>}
                            </Box>
                        </Box>
                        <Box>
                            <Typography variant="subtitle1" className="font-bold mb-2">
                                Drop Zones:
                            </Typography>
                            <Box className="space-y-2">
                                {question?.options.length > 0 ?
                                    question.options[1]?.map((zone, idx) => (
                                        <Box key={`zone-${idx}`} className="p-3 border border-dashed rounded bg-gray-50">
                                            <Typography variant="subtitle2">{zone.label}</Typography>
                                        </Box>
                                    )) :
                                    <Typography variant="subtitle2" className="italic text-gray-500 pl-4">
                                        No items to match, go to edit question to add items.
                                    </Typography>}
                            </Box>
                        </Box>
                    </Box>
                );

            case 'Fill in the Blanks':
            case 'Interactive Simulations':
            case 'Short Answers':
            case 'Case Studies':
            case 'Creative Writing':
            case 'Reflective Journals':
                return

            case 'Essay Questions':
                return (
                    <Box className="mt-4">
                        {question.options && (
                            <>
                                <Typography variant="subtitle1" className="font-bold mb-2">
                                    Key Points to Cover:
                                </Typography>
                                <List dense>
                                    {question?.options.length > 0 ? question.options.map((point, idx) => (
                                        <ListItem key={idx}>
                                            <ListItemText primary={`• ${point}`} />
                                        </ListItem>
                                    )) : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No key points, go to edit question to add items.</Typography>}
                                </List>
                            </>
                        )}
                    </Box>
                );

            case 'Coding':
                return (
                    <Box className="mt-4">
                        <Box className="mt-4">
                            <Typography variant="subtitle1" className="font-bold mb-2">
                                Expected Output:
                            </Typography>
                            <Box className="bg-gray-100 p-3 rounded">
                                <Typography>{question.answer || "Will be evaluated based on correctness"}</Typography>
                            </Box>
                        </Box>
                    </Box>
                );

            case 'Image-Based Questions':
            case 'Image-Bassed Questions':
                return (
                    <Box className="mt-4">
                        <Box className="bg-blue-50 p-4 rounded text-center">
                            <img src={question.options && question?.options[0]} alt="image-based-alt" className="h-40 w-full" />
                        </Box>
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Image Description:
                        </Typography>

                        <Typography variant="subtitle1" className={`font-bold mb-2 ${question.options ? '' : 'italic text-gray-500 text-[0.875rem]'}`}>
                            {question.options ? question.options[1] : 'No description provided'}
                        </Typography>

                    </Box>
                );

            case 'Video Response':
                return (
                    <Box className="mt-4">
                        {question.options?.[0] && (
                            <Box className="mb-4">
                                <video controls className="w-full h-56 rounded-lg shadow-md" poster="/video-poster.jpg">
                                    <source src={question.options[0]} type="video/mp4" />
                                    Your browser does not support the video tag.
                                </video>
                                <Typography variant="caption" className="block mt-1 text-gray-500">
                                    Video: {question.options[0].split('/').pop()}
                                </Typography>
                            </Box>
                        )}
                    </Box>
                );

            case 'Audio Recordings':
                return (
                    <Box className="mt-4">
                        {question.options?.[0] && (
                            <Box className="mb-4">
                                <audio controls className="w-full">
                                    <source src={question.options[0]} type="audio/mpeg" />
                                    Your browser does not support the audio element.
                                </audio>
                            </Box>
                        )}
                    </Box>
                );

            case 'Crosswords':
            case 'Crosswords and Puzzles':
                let answerObj = {};
                try {
                    answerObj = JSON.parse(question.answer);
                } catch (e) {
                    // If parsing fails, try to extract words from the string
                    const wordPairs = question.answer.split(',').map(pair => pair.trim().split(':'));
                    wordPairs.forEach(([number, word]) => {
                        if (number && word) {
                            answerObj[number] = word.trim();
                        }
                    });
                }

                // Extract words from the parsed object
                const words = Object.entries(answerObj).map(([number, word]) => ({
                    number,
                    word: word.toString().toUpperCase(),
                    direction: number % 2 === 1 ? 'across' : 'down'
                }));

                // Determine grid size based on longest word plus buffer
                const longestWordLength = Math.max(...words.map(w => w.word.length), 0);
                const gridSize = Math.min(Math.max(longestWordLength + 4, 8), 15); // Between 8x8 and 15x15

                // Create empty grid
                const emptyGrid = Array(gridSize).fill().map(() =>
                    Array(gridSize).fill({ letter: '', number: '' })
                );

                // Position words in the grid with simple layout
                let gridData = JSON.parse(JSON.stringify(emptyGrid)); // Deep copy
                words.forEach(({ word, number, direction }, wordIndex) => {
                    const row = direction === 'across' ? wordIndex * 2 + 1 : 1;
                    const col = direction === 'across' ? 1 : wordIndex * 2 + 1;

                    for (let i = 0; i < word.length; i++) {
                        const r = direction === 'across' ? row : row + i;
                        const c = direction === 'across' ? col + i : col;

                        if (r < gridSize && c < gridSize) {
                            gridData[r][c] = {
                                letter: word[i],
                                number: i === 0 ? number : '',
                                isWord: true
                            };
                        }
                    }
                });

                const defaultClues = {
                    '1': 'vlearned core',
                    '2': 'vbuilder',
                    '3': 'vpublisher',
                    '4': 'vlive'
                };

                const clues = {
                    across: {},
                    down: {}
                };

                words.forEach(({ number, direction }) => {
                    clues[direction][number] = question.clues?.[number] ||
                        defaultClues[number] ||
                        `Word ${number} (${answerObj[number]?.length || 0} letters)`;
                });

                return (
                    <Box className="mt-4">
                        {/* Crossword Grid */}
                        <Box className="mt-6 mx-auto" style={{ maxWidth: '100%', overflowX: 'auto' }}>
                            <Box className="inline-grid gap-0 border-2 border-gray-800"
                                style={{
                                    gridTemplateColumns: `repeat(${gridSize}, minmax(30px, 1fr))`
                                }}>
                                {gridData.map((row, rowIndex) =>
                                    row.map((cell, colIndex) => {
                                        const isBlack = !cell.letter;
                                        const isWord = cell.isWord;
                                        const cellNumber = cell.number || '';

                                        return (
                                            <Box key={`cell-${rowIndex}-${colIndex}`} className={`aspect-square border border-gray-600 relative ${isBlack ? 'bg-gray-800' : isWord ? 'bg-green-100' : 'bg-white'}`}>
                                                {!isBlack && (
                                                    <>
                                                        {cellNumber && (
                                                            <Box className="absolute top-0 left-0 text-xs p-1 text-gray-600">
                                                                {cellNumber}
                                                            </Box>
                                                        )}
                                                        <Box className="flex items-center justify-center h-full text-xl font-bold">
                                                            {cell.letter}
                                                        </Box>
                                                    </>
                                                )}
                                            </Box>
                                        );
                                    })
                                )}
                            </Box>
                            <Box className="pl-10"></Box>
                        </Box>
                    </Box>
                );

            case 'Peer Review':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Rubric:
                        </Typography>
                        {question.options.length > 0 ? <Box className="bg-gray-100 p-4 rounded">
                            {Object.entries(question.options[0]).map(([criterion, maxScore], idx) => (
                                <Box key={idx} className="mb-2">
                                    <Typography>
                                        <span className="font-bold">{criterion}</span>: {maxScore}
                                    </Typography>
                                </Box>
                            ))}
                        </Box> :
                            <Typography variant="subtitle2" className="italic text-gray-500 pl-4">
                                No specifications, go to edit question to add items.
                            </Typography>}
                    </Box>
                );

            case 'Project-Based':
                return (
                    <Box className="mt-4 grid grid-cols-2">
                        <div>
                            <Typography variant="subtitle1" className="font-bold mb-2">
                                Deliverables:
                            </Typography>
                            <Typography variant="subtitle1" className="font-bold mb-2">
                                {question?.options.length > 0 ? question?.options[0] : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No items to match, go to edit question to add items.</Typography>}
                            </Typography>
                        </div>
                        <div>
                            <Typography variant="subtitle1" className="font-bold mt-4 mb-2">
                                Grading Criteria:
                            </Typography>
                            <Typography variant="subtitle1" className="font-bold mb-2">
                                {question?.options.length > 0 ? question?.options[1] : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No items to match, go to edit question to add items.</Typography>}
                            </Typography>
                        </div>
                    </Box>
                );

            case 'Group Assignments':
                return (
                    <Box className="mt-4">
                        {/* <Typography variant="subtitle1" className="font-bold mb-2">
                            Group Task:
                        </Typography> */}
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Submission Requirements:
                        </Typography>
                        <List dense>
                            {question?.options.length > 0 ? question.options?.map((item, idx) => (
                                <ListItem key={idx}>
                                    <ListItemText primary={`• ${item}`} />
                                </ListItem>
                            )) : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No requirements, go to edit question to add items.</Typography>}
                        </List>
                    </Box>
                );

            case 'Debates':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Debate Positions:
                        </Typography>
                        <Box className="space-y-2">
                            {question?.options.length > 0 ? question.options?.map((position, idx) => (
                                <Card key={idx} className="p-3 bg-blue-50">
                                    <Typography>{position}</Typography>
                                </Card>
                            )) : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No position data provided, go to edit question to add items.</Typography>}
                        </Box>
                    </Box>
                );

            case 'Mind Maps':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Expected Branches:
                        </Typography>
                        <List dense>
                            {question?.options.length > 0 ? question.options?.map((branch, idx) => (
                                <ListItem key={idx}>
                                    <ListItemText primary={`• ${branch}`} />
                                </ListItem>
                            )) : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No branches, go to edit question to add items.</Typography>}
                        </List>
                    </Box>
                );

            case 'Data Analysis':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Dataset Information:
                        </Typography>
                        <Box className="bg-gray-100 p-3 rounded">
                            <Typography className="mt-2">
                                <span className="font-bold">Tools:</span> {question.options?.[1]}
                            </Typography>
                            <Box className="bg-blue-50 p-4 rounded text-center">
                                {question.options?.[0] ? (
                                    /\.(pdf|PDF)$/.test(question.options[0]) ? (
                                        <embed
                                            src={question.options[0]}
                                            type="application/pdf"
                                            width="100%"
                                            height={256}
                                        />
                                    ) : /\.(jpg|jpeg|png|gif|JPG|JPEG|PNG|GIF)$/.test(question.options[0]) ? (
                                        <img
                                            src={question.options[0]}
                                            alt="Embedded content"
                                            className="max-h-64 mx-auto"
                                        />
                                    ) : (
                                        <div className="p-4">
                                            <div className="hidden md:block"> {/* Show only on desktop */}
                                                <iframe
                                                    src={question.options[0]}
                                                    width="100%"
                                                    height="500px"
                                                    sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                                                    title="Embedded content"
                                                    className="border rounded mb-4"
                                                    onError={() => setFallbackToLink(true)}
                                                />
                                            </div>

                                            {/* Mobile fallback */}
                                            <div className="md:hidden p-4"> {/* Show only on mobile */}
                                                <Typography variant="body1" className="mb-2">
                                                    Content preview not available on mobile:
                                                </Typography>
                                                <Button variant="contained" color="primary" href={question.options[0]} target="_blank" rel="noopener noreferrer">
                                                    Open in Browser
                                                </Button>
                                            </div>
                                        </div>
                                    )
                                ) : (
                                    <Typography color="textSecondary">No file URL provided</Typography>
                                )}
                            </Box>
                        </Box>
                    </Box>
                );

            case 'Interactive Diagrams':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Diagram Instructions:
                        </Typography>
                        <Box className="bg-blue-50 p-4 rounded text-center">
                            {question.options?.[0] ? (
                                /\.(pdf|PDF)$/.test(question.options[0]) ? (
                                    <embed
                                        src={question.options[0]}
                                        type="application/pdf"
                                        width="100%"
                                        height={256}
                                    />
                                ) : /\.(jpg|jpeg|png|gif|JPG|JPEG|PNG|GIF)$/.test(question.options[0]) ? (
                                    <img
                                        src={question.options[0]}
                                        alt="Embedded content"
                                        className="max-h-64 mx-auto"
                                    />
                                ) : (
                                    <div className="p-4">
                                        <div className="hidden md:block"> {/* Show only on desktop */}
                                            <iframe
                                                src={question.options[0]}
                                                width="100%"
                                                height="500px"
                                                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                                                title="Embedded content"
                                                className="border rounded mb-4"
                                                onError={() => setFallbackToLink(true)}
                                            />
                                        </div>

                                        {/* Mobile fallback */}
                                        <div className="md:hidden p-4"> {/* Show only on mobile */}
                                            <Typography variant="body1" className="mb-2">
                                                Content preview not available on mobile:
                                            </Typography>
                                            <Button variant="contained" color="primary" href={question.options[0]} target="_blank" rel="noopener noreferrer">
                                                Open in Browser
                                            </Button>
                                        </div>
                                    </div>
                                )
                            ) : (
                                <Typography color="textSecondary">No file URL provided</Typography>
                            )}
                        </Box>
                    </Box>
                );

            case 'Presentations':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Presentation Requirements:
                        </Typography>
                        <List dense>
                            {question?.options.length > 0 ? question.options?.map((req, idx) => (
                                <ListItem key={idx}>
                                    <ListItemText primary={`• ${req.trim()}`} />
                                </ListItem>
                            )) : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No requirements, go to edit question to add items.</Typography>}
                        </List>
                    </Box>
                );

            case 'Translation Assignments':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Text to Translate:
                        </Typography>
                        <Box className="bg-blue-50 p-4 rounded text-center">
                            {question.options?.[0] ? (
                                /\.(pdf|PDF)$/.test(question.options[0]) ? (
                                    <embed
                                        src={question.options[0]}
                                        type="application/pdf"
                                        width="100%"
                                        height={256}
                                    />
                                ) : /\.(jpg|jpeg|png|gif|JPG|JPEG|PNG|GIF)$/.test(question.options[0]) ? (
                                    <img
                                        src={question.options[0]}
                                        alt="Embedded content"
                                        className="max-h-64 mx-auto"
                                    />
                                ) : (
                                    <div className="p-4">
                                        <div className="hidden md:block"> {/* Show only on desktop */}
                                            <iframe
                                                src={question.options[0]}
                                                width="100%"
                                                height="500px"
                                                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                                                title="Embedded content"
                                                className="border rounded mb-4"
                                                onError={() => setFallbackToLink(true)}
                                            />
                                        </div>

                                        {/* Mobile fallback */}
                                        <div className="md:hidden p-4"> {/* Show only on mobile */}
                                            <Typography variant="body1" className="mb-2">
                                                Content preview not available on mobile:
                                            </Typography>
                                            <Button variant="contained" color="primary" href={question.options[0]} target="_blank" rel="noopener noreferrer">
                                                Open in Browser
                                            </Button>
                                        </div>
                                    </div>
                                )
                            ) : (
                                <Typography color="textSecondary">No file URL provided</Typography>
                            )}
                        </Box>
                    </Box>
                );

            case 'Cultural Analysis':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Analysis Requirements:
                        </Typography>
                        <Box className="bg-green-50 p-4 rounded">
                            <Typography>{question.question}</Typography>
                        </Box>
                    </Box>
                );

            case 'Survey-Based':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Survey Design Requirements:
                        </Typography>
                        <Box className="grid grid-cols-2 gap-4">
                            <Box>
                                <Typography variant="subtitle2" className="font-bold">
                                    Tools
                                </Typography>
                                <Typography>{question.options?.[0]}</Typography>
                            </Box>
                            <Box>
                                <Typography variant="subtitle2" className="font-bold">
                                    Audience
                                </Typography>
                                <Typography>{question.options?.[1]}</Typography>
                            </Box>
                        </Box>
                    </Box>
                );

            case 'Public Speaking':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Speech Requirements:
                        </Typography>
                        <List dense>
                            {question.options.lenght > 0 ? question?.options?.map((q, idx) => (
                                <ListItem key={idx}>
                                    <ListItemText primary={`• ${q}`} />
                                </ListItem>
                            )) : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No requirements, go to edit question to add items.</Typography>}
                        </List>
                    </Box>
                );

            case 'Virtual Field Trips':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Virtual Location:
                        </Typography>
                        <Box className="bg-blue-50 p-4 rounded text-center">
                            {question.options?.[0] ? (
                                /\.(pdf|PDF)$/.test(question.options[0]) ? (
                                    <embed
                                        src={question.options[0]}
                                        type="application/pdf"
                                        width="100%"
                                        height={256}
                                    />
                                ) : /\.(jpg|jpeg|png|gif|JPG|JPEG|PNG|GIF)$/.test(question.options[0]) ? (
                                    <img
                                        src={question.options[0]}
                                        alt="Embedded content"
                                        className="max-h-64 mx-auto"
                                    />
                                ) : (
                                    <div className="p-4">
                                        <div className="hidden md:block"> {/* Show only on desktop */}
                                            <iframe
                                                src={question.options[0]}
                                                width="100%"
                                                height="500px"
                                                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                                                title="Embedded content"
                                                className="border rounded mb-4"
                                                onError={() => setFallbackToLink(true)}
                                            />
                                        </div>

                                        {/* Mobile fallback */}
                                        <div className="md:hidden p-4"> {/* Show only on mobile */}
                                            <Typography variant="body1" className="mb-2">
                                                Content preview not available on mobile:
                                            </Typography>
                                            <Button variant="contained" color="primary" href={question.options[0]} target="_blank" rel="noopener noreferrer">
                                                Open in Browser
                                            </Button>
                                        </div>
                                    </div>
                                )
                            ) : (
                                <Typography color="textSecondary">No file URL provided</Typography>
                            )}
                        </Box>
                    </Box>
                );

            case 'VR Assignments':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            URL:
                        </Typography>
                        <Box className="bg-blue-50 p-4 rounded text-center">
                            {question.options?.[0] ? (
                                /\.(pdf|PDF)$/.test(question.options[0]) ? (
                                    <embed
                                        src={question.options[0]}
                                        type="application/pdf"
                                        width="100%"
                                        height={256}
                                    />
                                ) : /\.(jpg|jpeg|png|gif|JPG|JPEG|PNG|GIF)$/.test(question.options[0]) ? (
                                    <img
                                        src={question.options[0]}
                                        alt="Embedded content"
                                        className="max-h-64 mx-auto"
                                    />
                                ) : (
                                    <div className="p-4">
                                        <div className="hidden md:block"> {/* Show only on desktop */}
                                            <iframe
                                                src={question.options[0]}
                                                width="100%"
                                                height="500px"
                                                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                                                title="Embedded content"
                                                className="border rounded mb-4"
                                                onError={() => setFallbackToLink(true)}
                                            />
                                        </div>

                                        {/* Mobile fallback */}
                                        <div className="md:hidden p-4"> {/* Show only on mobile */}
                                            <Typography variant="body1" className="mb-2">
                                                Content preview not available on mobile:
                                            </Typography>
                                            <Button variant="contained" color="primary" href={question.options[0]} target="_blank" rel="noopener noreferrer">
                                                Open in Browser
                                            </Button>
                                        </div>
                                    </div>
                                )
                            ) : (
                                <Typography color="textSecondary">No file URL provided</Typography>
                            )}
                        </Box>
                        <Typography variant="subtitle1" className="font-bold" sx={{ mt: 2 }}>
                            Tasks:
                        </Typography>
                        <Typography variant="body" className="pl-6">
                            {question?.options.length > 0 ? question?.options[1] : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No tasks, go to edit question to add items.</Typography>}
                        </Typography>
                    </Box>
                );

            case 'Annotated Texts':
                return (
                    <Box className="mt-4">
                        <Box className="bg-blue-50 p-4 rounded text-center">
                            {question.options?.[0] ? (
                                /\.(pdf|PDF)$/.test(question.options[0]) ? (
                                    <embed
                                        src={question.options[0]}
                                        type="application/pdf"
                                        width="100%"
                                        height={256}
                                    />
                                ) : /\.(jpg|jpeg|png|gif|JPG|JPEG|PNG|GIF)$/.test(question.options[0]) ? (
                                    <img
                                        src={question.options[0]}
                                        alt="Embedded content"
                                        className="max-h-64 mx-auto"
                                    />
                                ) : (
                                    <div className="p-4">
                                        <div className="hidden md:block"> {/* Show only on desktop */}
                                            <iframe
                                                src={question.options[0]}
                                                width="100%"
                                                height="500px"
                                                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                                                title="Embedded content"
                                                className="border rounded mb-4"
                                                onError={() => setFallbackToLink(true)}
                                            />
                                        </div>

                                        {/* Mobile fallback */}
                                        <div className="md:hidden p-4"> {/* Show only on mobile */}
                                            <Typography variant="body1" className="mb-2">
                                                Content preview not available on mobile:
                                            </Typography>
                                            <Button variant="contained" color="primary" href={question.options[0]} target="_blank" rel="noopener noreferrer">
                                                Open in Browser
                                            </Button>
                                        </div>
                                    </div>
                                )
                            ) : (
                                <Typography color="textSecondary">No file URL provided</Typography>
                            )}
                        </Box>
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Expectations
                        </Typography>
                        <Typography variant="subtitle2" className="font-bold mb-2 pl-6">
                            {question?.options.length > 0 ? question?.options[1] : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No items to match, go to edit question to add items.</Typography>}
                        </Typography>
                    </Box>
                );

            case 'Interview Assignments':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Interview Requirements:
                        </Typography>
                        <List dense>
                            {question?.options.lenght > 0 ? question?.options?.map((q, idx) => (
                                <ListItem key={idx}>
                                    <ListItemText primary={`• ${q}`} />
                                </ListItem>
                            )) : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No requirements, go to edit question to add items.</Typography>}
                        </List>
                    </Box>
                );

            case 'Role Play':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mt-4 mb-2">
                            Postions and Roles
                        </Typography>
                        <List dense>
                            {question.options.length > 0 ?
                                question?.options?.map((q, idx) => (
                                    <div key={idx}>
                                        <Typography variant="subtitle2" className="font-bold mt-4 mb-2">
                                            {Object.keys(q)[0]}
                                        </Typography>

                                        {Object.values(q)[0]?.split(', ')?.map((x, i) => (
                                            <ListItem key={i}>
                                                <ListItemText primary={`• ${x.trim()}`} />
                                            </ListItem>
                                        ))}
                                    </div>
                                )) :
                                <Typography variant="subtitle2" className="italic text-gray-500 pl-4">
                                    No items to match, go to edit question to add items.
                                </Typography>}
                        </List>
                    </Box>
                );

            case 'Scenario-Based Assignment':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Scenario:
                        </Typography>
                        <Box className="bg-yellow-50 p-4 rounded">
                            <Typography>{question.question}</Typography>
                        </Box>
                    </Box>
                );

            case 'Lab Reports':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Experiment Details:
                        </Typography>
                        <Box className="bg-gray-100 p-4 rounded">
                            <Typography>{question.question}</Typography>
                        </Box>
                        <Typography variant="subtitle1" className="font-bold mt-4 mb-2">
                            Required Materials:
                        </Typography>
                        <List dense>
                            {question?.options.length > 0 ? question?.options?.map((material, idx) => (
                                <ListItem key={idx}>
                                    <ListItemText primary={`• ${material}`} />
                                </ListItem>
                            )) : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No items, go to edit question to add items.</Typography>}
                        </List>
                    </Box>
                );

            case 'Interactive Games':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Game Instructions:
                        </Typography>
                        <Box className="bg-blue-50 p-4 rounded text-center">
                            {question.options?.[0] ? (
                                /\.(pdf|PDF)$/.test(question.options[0]) ? (
                                    <embed
                                        src={question.options[0]}
                                        type="application/pdf"
                                        width="100%"
                                        height={256}
                                    />
                                ) : /\.(jpg|jpeg|png|gif|JPG|JPEG|PNG|GIF)$/.test(question.options[0]) ? (
                                    <img
                                        src={question.options[0]}
                                        alt="Embedded content"
                                        className="max-h-64 mx-auto"
                                    />
                                ) : (
                                    <div className="p-4">
                                        <div className="hidden md:block"> {/* Show only on desktop */}
                                            <iframe
                                                src={question.options[0]}
                                                width="100%"
                                                height="500px"
                                                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                                                title="Embedded content"
                                                className="border rounded mb-4"
                                                onError={() => setFallbackToLink(true)}
                                            />
                                        </div>

                                        {/* Mobile fallback */}
                                        <div className="md:hidden p-4"> {/* Show only on mobile */}
                                            <Typography variant="body1" className="mb-2">
                                                Content preview not available on mobile:
                                            </Typography>
                                            <Button variant="contained" color="primary" href={question.options[0]} target="_blank" rel="noopener noreferrer">
                                                Open in Browser
                                            </Button>
                                        </div>
                                    </div>
                                )
                            ) : (
                                <Typography color="textSecondary">No file URL provided</Typography>
                            )}
                        </Box>
                    </Box>
                );

            case 'Timeline Assignments':
                return (
                    <Box className="mt-4">
                        <Typography variant="subtitle1" className="font-bold mb-2">
                            Timeline Requirements
                        </Typography>
                        <Box className="grid grid-cols-2 gap-4">
                            <Box>
                                <Typography variant="subtitle2" className="font-bold">
                                    Tools
                                </Typography>
                                <Typography>{question?.options.length > 0 ? question.options?.[0] : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No tools, go to edit question to add items.</Typography>}</Typography>
                            </Box>
                            <Box>
                                <Typography variant="subtitle2" className="font-bold">
                                    Content
                                </Typography>
                                <Typography>{question?.options.length > 0 ? question.options?.[1] : <Typography variant="subtitle2" className="italic text-gray-500 pl-4">No content, go to edit question to add items.</Typography>}</Typography>
                            </Box>
                        </Box>
                    </Box>
                );

            default:
                return (
                    <Typography variant="body1" className="text-gray-600 mt-4">
                        [Unsupported question type]
                    </Typography>
                );
        }
    };

    return (
        <Card className="p-6 mb-6 shadow-md border-l-4 border-blue-500">
            <Box className="flex justify-between items-start">
                <Typography variant="h6" className="font-semibold text-gray-800 mb-2">
                    {question?.question.startsWith(`${index + 1}.`) ? '' : `${index + 1}.`} {question?.question}
                </Typography>
                <Chip label={`${question?.score} pts`} color="warning" size="small" className="ml-2 font-bold" />
            </Box>

            {question.type && (
                <Typography variant="body2" className="text-gray-600 italic mt-1 mb-3 font-bold">
                    ({question.type})
                </Typography>
            )}

            <Divider className="my-3" sx={{ mt: 1 }} />

            {renderQuestionSpecificContent()}
            {renderAnswerSection()}
        </Card>
    );
};

export default QuestionRenderer;
