import { Card, Typography, Box, List, ListItem, ListItemText } from '@mui/material';
import { useAuth } from '../utils/AuthContext';
import QuestionRenderer from './QuestionViewRenderQuestions';

const QuestionView = ({ quiz }) => {
    const { user } = useAuth();

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <div className="w-full mx-auto">
                <Card className="p-6 mb-6 shadow-md">
                    <Typography variant="h4" className="font-bold text-blue-700 text-left">
                        {quiz?.assessment.name}
                    </Typography>
                    <Typography variant="h6" className="font-semibold text-gray-700 mb-2">
                        Instructions:
                    </Typography>
                    <div className='ml-4'>
                        <Typography variant="body1" className="text-gray-600">
                            {quiz?.assessment.instructions || <span className='italic text-gray-400'>No instructions provided.</span>}
                        </Typography>
                    </div>
                    <Box className="mt-4 text-gray-500">
                        <Typography>
                            Due Date:{" "}
                            <span className="font-semibold">
                                {/* {new Date(quiz?.dueDate).toISOString().split("T")[0]} */}
                                {quiz?.assessment.dueDate.slice(0, 10)}
                            </span>
                        </Typography>
                        {user?.organizationType.toLowerCase() === 'school' ?
                            <>
                                <Typography>
                                    Start Time:{" "}
                                    <span className="font-semibold">
                                        {/* {convertTo12HourFormat(quiz?.startTime)} */}
                                        {quiz?.assessment.startTime}
                                    </span>
                                </Typography>
                                <Typography>
                                    End Time:{" "}
                                    <span className="font-semibold">
                                        {/* {convertTo12HourFormat(quiz?.endTime)} */}
                                        {quiz?.assessment.endTime}
                                    </span>
                                </Typography>
                            </>
                            :
                            <>
                                <Typography>
                                    End Date:{" "}
                                    <span className="font-semibold">
                                        {/* {new Date(quiz?.endDate).toISOString().split("T")[0]} */}
                                        {quiz?.assessment.endDate}
                                    </span>
                                </Typography>
                            </>
                        }
                        <div>
                            <Typography variant="body1" className="text-gray-600">
                                Total marks: {quiz?.assessment?.maxScore} marks
                            </Typography>
                            <Typography variant="body1" className="text-green-600">
                                Pass mark: {quiz?.assessment?.weightage}%
                            </Typography>
                        </div>
                    </Box>
                </Card>

                <Card className="p-6 mb-6 shadow-md">
                    <Typography variant="h5" className="font-bold text-blue-800 mb-4">Files/Resources</Typography>
                    {quiz?.assessment?.resources?.length > 0 ? (
                        <List className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                            {quiz?.assessment.resources.map((resource, index) => {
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

                {quiz?.questions?.length > 0 ? (
                    quiz?.questions.map((question, index) => (
                        <QuestionRenderer
                            key={question.question_id}
                            question={question}
                            index={index}
                        />
                    ))
                ) : (
                    <Typography variant="body1" className="text-gray-600 text-center">
                        No questions available for this quiz.
                    </Typography>
                )}
            </div>
        </div>
    );
};

export default QuestionView;
