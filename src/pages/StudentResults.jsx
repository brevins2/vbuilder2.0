import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../utils/AuthContext';
import Footer from '../components/Footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { ScrollArea } from '../components/ui/scroll-area';
import { Button } from '../components/ui/button';
import { ChevronLeft, Check, CircleX, Code, ImageIcon, VideoIcon, AudioLines, FileText } from 'lucide-react';

const StudentResults = () => {
  const { ASSESSMENT_ID } = useParams();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [quizDetails, setQuizDetails] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [error, setError] = useState(null);

  const getFileUrl = (filePath) => {
    if (!filePath) return null;
    const cleanPath = filePath.startsWith('/') ? filePath.substring(1) : filePath;
    return `http://localhost:2023/${cleanPath}`;
  };

  const getFileType = (fileName) => {
    if (!fileName) return 'unknown';
    const extension = fileName.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension)) return 'image';
    if (['pdf'].includes(extension)) return 'pdf';
    if (['doc', 'docx'].includes(extension)) return 'document';
    if (['mp4', 'mov', 'avi'].includes(extension)) return 'video';
    if (['mp3', 'wav', 'ogg'].includes(extension)) return 'audio';
    return 'file';
  };

  const studentId = user?.role_id;

  const fetchResults = async () => {
    if (!studentId) {
      setError("Student ID not found. Cannot fetch results.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setQuizDetails(null);
    setSubmission(null);

    try {
      const quizRes = await axiosInstance.get(`assessments/questions/${ASSESSMENT_ID}`);
      if (quizRes.data.data && quizRes.data.data.assessment && quizRes.data.data.questions) {
        const fetchedQuizDetails = {
          ...quizRes.data.data.assessment,
          questions: quizRes.data.data.questions
        };
        setQuizDetails(fetchedQuizDetails);
        console.log(fetchedQuizDetails);
      } else {
        throw new Error("Assessment details or questions not found in response");
      }

      try {
        const submissionRes = await axiosInstance.get(`assessments/${ASSESSMENT_ID}/submissions/${studentId}`);
        if (submissionRes.data.data) {
          setSubmission(submissionRes.data.data);
        } else {
          setError("No submission found for this student for this assessment.");
        }
      } catch (subError) {
        if (subError.response && subError.response.status === 404) {
          setError("No submission found for this student for this assessment.");
        } else {
          console.error('Error fetching submission details:', subError);
          throw new Error("Failed to fetch submission details.");
        }
      }
    } catch (err) {
      console.error('Error fetching results:', err);
      setError(err.message || "Failed to load assessment results. Please try again.");
      setQuizDetails(null);
      setSubmission(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, [ASSESSMENT_ID, studentId]);

  const calculatePercentage = useCallback(() => {
    if (!quizDetails?.questions || !submission?.answers) return null;

    const total = quizDetails.questions.reduce((acc, q) => acc + (q.score || 0), 0);
    if (total <= 0) return null;

    if (submission.score !== undefined && submission.score !== null) {
      return parseFloat(submission.score).toFixed(2);
    }

    const obtained = submission.answers.reduce((acc, a) => acc + (a.score || 0), 0);
    return ((obtained / total) * 100).toFixed(2);
  }, [quizDetails, submission]);

  const getInitials = (name) => {
    if (!name) return user?.firstName?.[0] || 'U';
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const renderQuestionAnswer = (question, userAnswer) => {
    const questionType = question.type || 'Multiple Choice (MCQ)';
    const userResponse = userAnswer?.selectedOption || userAnswer?.answer;
    const isFileAnswer = typeof userResponse === 'string' && (userResponse.startsWith('/uploads/') || userResponse.startsWith('uploads/'));

    if (isFileAnswer) {
      const fileUrl = getFileUrl(userResponse);
      const fileType = getFileType(userResponse);
      
      return (
        <div className="space-y-2">
          <div className="p-3 bg-muted/40 rounded-md border">
            <p className="font-medium">Submitted file:</p>
            <div className="mt-2 flex items-center gap-3">
              {fileType === 'image' && (
                <img 
                  src={fileUrl} 
                  alt="Submitted file" 
                  className="h-24 object-contain rounded border"
                />
              )}
              {fileType === 'pdf' && (
                <div className="flex items-center gap-2 text-blue-600">
                  <FileText className="h-6 w-6" />
                  <a href={fileUrl} target="_blank" rel="noopener noreferrer">
                    View PDF
                  </a>
                </div>
              )}
              {fileType === 'document' && (
                <div className="flex items-center gap-2 text-blue-600">
                  <FileText className="h-6 w-6" />
                  <a href={fileUrl} target="_blank" rel="noopener noreferrer">
                    View Document
                  </a>
                </div>
              )}
              {fileType === 'video' && (
                <video controls className="h-24">
                  <source src={fileUrl} type={`video/${fileType}`} />
                </video>
              )}
              {fileType === 'audio' && (
                <audio controls>
                  <source src={fileUrl} type={`audio/${fileType}`} />
                </audio>
              )}
              {fileType === 'file' && (
                <a 
                  href={fileUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Download File
                </a>
              )}
            </div>
          </div>
        </div>
      );
    }

    const getQuestionIcon = () => {
      switch (questionType) {
        case 'Coding': return <Code className="h-4 w-4 mr-2" />;
        case 'Image-Based Questions': return <ImageIcon className="h-4 w-4 mr-2" />;
        case 'Video Response': return <VideoIcon className="h-4 w-4 mr-2" />;
        case 'Audio Recordings': return <AudioLines className="h-4 w-4 mr-2" />;
        case 'Essay Questions':
        case 'Short Answers':
        case 'Reflective Journals': return <FileText className="h-4 w-4 mr-2" />;
        default: return null;
      }
    };

    const renderDefaultAnswer = () => (
      <div className="p-3 bg-muted/40 rounded-md">
        <pre className="text-xs overflow-x-auto">
          {JSON.stringify(userResponse || 'No answer provided', null, 2)}
        </pre>
      </div>
    );

    switch (questionType) {
      case 'Multiple Choice (MCQ)':
      case 'True/False':
        return (
          <div className="space-y-2">
            {question.options?.map((option, idx) => {
              const isSelected = typeof userResponse === 'string' ? userResponse === option : JSON.stringify(userResponse) === JSON.stringify(option);
              const isAnswer = option === question.answer;

              return (
                <div key={idx} className={`p-3 rounded-md text-sm flex items-center justify-between border
                    ${isSelected && isAnswer ? 'bg-success/10 border-success/30' :
                    isSelected ? 'bg-destructive/10 border-destructive/30' :
                      isAnswer ? 'bg-muted border-success/30 font-medium' : 'bg-muted/40 border-muted'}`}
                >
                  <div>{option}</div>
                  <div className="flex items-center gap-2 text-xs">
                    {isSelected && <span>(Your Answer)</span>}
                    {isAnswer && <Check className="h-4 w-4 text-success" />}
                  </div>
                </div>
              );
            })}
          </div>
        );

      case 'Fill in the Blanks':
      case 'Short Answers':
        return (
          <div className="space-y-2">
            <div className="p-3 bg-muted/40 rounded-md border">
              <p className="font-medium">Your answer:</p>
              <p className='text-green-500'>{question.answer || 'No answer provided'}</p>
            </div>
            <div className="p-3 bg-success/10 rounded-md border border-success/30">
              <p className="font-medium">Correct answer:</p>
              <p>{question.answer}</p>
            </div>
          </div>
        );

      case 'Essay Questions':
      case 'Reflective Journals':
        return (
          <div className="space-y-2">
            <div className="p-3 bg-muted/40 rounded-md border">
              <p className="font-medium">Your response:</p>
              <p className="whitespace-pre-line">{userResponse || 'No answer provided'}</p>
            </div>
            {question.answer && (
              <div className="p-3 bg-success/10 rounded-md border border-success/30">
                <p className="font-medium">Model answer:</p>
                <p className="whitespace-pre-line">{question.answer}</p>
              </div>
            )}
          </div>
        );

      case 'Matching Pairs':
        return (
          <div className="space-y-2">
            {Array.isArray(userResponse) ? (
              userResponse.map((pair, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 bg-muted/40 rounded-md border">
                  <span className="font-medium">{pair.left}</span>
                  <span>→</span>
                  <span>{pair.right}</span>
                </div>
              ))
            ) : (
              <p>No matching pairs submitted</p>
            )}
          </div>
        );

      case 'Drag & Drop':
        return (
          <div className="space-y-2">
            {userResponse ? (
              <div className="p-3 bg-muted/40 rounded-md border">
                <p className="font-medium">Your arrangement:</p>
                <pre className="text-xs">{JSON.stringify(userResponse, null, 2)}</pre>
              </div>
            ) : (
              <p>No drag & drop answer submitted</p>
            )}
          </div>
        );

      case 'Coding':
        return (
          <div className="space-y-2">
            <div className="p-3 bg-muted/40 rounded-md border font-mono text-sm overflow-x-auto">
              <pre>{userResponse || 'No code submitted'}</pre>
            </div>
          </div>
        );

      case 'Image-Based Questions':
        return (
          <div className="space-y-2">
            {question.options?.[0] && (
              <img
                src={question.options[0]}
                alt="Question reference"
                className="max-h-60 rounded-md border object-contain"
              />
            )}
            <div className="p-3 bg-muted/40 rounded-md border">
              <p className="font-medium">Your analysis:</p>
              <p className="whitespace-pre-line">{userResponse || 'No analysis provided'}</p>
            </div>
          </div>
        );

      case 'Video Response':
      case 'Audio Recordings':
        return (
          <div className="space-y-2">
            {question.options?.[0] && (
              <div className="p-3 bg-muted/40 rounded-md border">
                <p className="font-medium">Media:</p>
                {questionType === 'Video Response' ? (
                  <video controls className="w-full rounded-md max-h-60">
                    <source src={question.options[0]} type="video/mp4" />
                  </video>
                ) : (
                  <audio controls className="w-full">
                    <source src={question.options[0]} type="audio/mpeg" />
                  </audio>
                )}
              </div>
            )}
            <div className="p-3 bg-muted/40 rounded-md border">
              <p className="font-medium">Your response:</p>
              <p className="whitespace-pre-line">{userResponse || 'No response provided'}</p>
            </div>
          </div>
        );

      case 'Peer Review':
      case 'Case Studies':
      case 'Project-Based':
      case 'Role Play':
      case 'Annotated Texts':
      case 'Debates':
      case 'Mind Maps':
      case 'Data Analysis':
      case 'Interactive Diagrams':
      case 'Creative Writing':
      case 'Presentations':
      case 'Translation Assignments':
      case 'Cultural Analysis':
      case 'Survey-Based':
      case 'Public Speaking':
      case 'Virtual Field Trips':
      case 'Interview Assignments':
      case 'Scenario-Based Assignment':
      case 'Lab Reports':
      case 'Interactive Games':
      case 'Timeline Assignments':
        return renderDefaultAnswer();

      default:
        return renderDefaultAnswer();
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
        <p className="text-muted-foreground">Loading your results...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <CircleX className="h-16 w-16 text-destructive mb-4" />
        <h2 className="text-xl font-semibold mb-2">Error Loading Results</h2>
        <p className="text-muted-foreground mb-6">{error}</p>
        <Button variant="outline" asChild>
          <Link to={`/account/dashboard/${user?.user}`}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </Link>
        </Button>
      </div>
    );
  }

  if (!quizDetails || !submission) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <CircleX className="h-16 w-16 text-destructive mb-4" />
        <h2 className="text-xl font-semibold mb-2">Results Not Available</h2>
        <p className="text-muted-foreground mb-6">Could not load the necessary details for this assessment result.</p>
        <Button variant="outline" asChild>
          <Link to={`/account/dashboard/${user?.user}`}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </Link>
        </Button>
      </div>
    );
  }

  const scorePercent = calculatePercentage();
  const studentName = `${user?.firstName || ''} ${user?.lastName || 'Student'}`;

  return (
    <div className="flex flex-col min-h-[84vh]">
      <div className="flex-grow bg-background px-4 py-6 md:px-6 lg:px-8">
        <Card className="shadow-sm border max-w-4xl mx-auto">
          <CardHeader className="flex flex-row items-center justify-between px-6">
            <div>
              <CardTitle className="text-xl font-bold">
                Assessment Results: {quizDetails?.name || 'Assessment'}
              </CardTitle>
              <CardDescription className="mt-1">
                Submitted on {formatDate(submission.submittedAt)}
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to={`/account/questions/${user?.user}`}>
                <ChevronLeft className="h-4 w-4 mr-2" /> Back to Assessments
              </Link>
            </Button>
          </CardHeader>

          <div className="border-t border-b bg-muted/30">
            <div className="flex flex-col sm:flex-row items-center justify-between py-4 px-6 gap-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-12 w-12 border">
                  <AvatarFallback>{getInitials(studentName)}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium">{studentName}</h3>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(submission.submittedAt)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Final Score</div>
                <div className={`text-2xl font-bold ${scorePercent !== null && parseFloat(scorePercent) >= 70 ? 'text-success' : 'text-destructive'}`}>
                  {scorePercent !== null ? `${scorePercent}%` : 'N/A'}
                </div>
              </div>
            </div>
          </div>

          <ScrollArea className="mt-4 max-h-[60vh] px-6 pb-6 overflow-y-auto">
            <div className="space-y-4">
              {quizDetails?.questions?.map((question, index) => {
                const userAnswer = submission?.answers?.find(a => a.question_id === question.question_id);
                const isCorrect = userAnswer?.score > 0;
                const questionType = question.type;

                return (
                  <Card key={question.question_id} className={`border ${isCorrect ? 'border-success/40' : 'border-destructive/40'}`}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-base font-medium flex items-center">
                          {getQuestionIcon(questionType)}
                          Question {index + 1} ({questionType})
                        </CardTitle>
                        <Badge variant={isCorrect ? "success" : "destructive"}>
                          {isCorrect ? "Correct" : "Incorrect"} ({userAnswer?.score || 0}/{question.score || 0})
                        </Badge>
                      </div>
                      <CardDescription className="mt-1 whitespace-pre-line">
                        {question.question}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pb-2 space-y-3">
                      {renderQuestionAnswer(question, userAnswer)}
                    </CardContent>
                  </Card>
                );
              })}
              {(!quizDetails?.questions || quizDetails.questions.length === 0) && (
                <p className="text-muted-foreground text-center py-6">No questions found for this assessment.</p>
              )}
            </div>
          </ScrollArea>
        </Card>
      </div>

      <div className="w-full my-4">
        <Footer />
      </div>
    </div>
  );

  function getQuestionIcon(questionType) {
    switch (questionType) {
      case 'Coding': return <Code className="h-4 w-4 mr-2" />;
      case 'Image-Based Questions': return <ImageIcon className="h-4 w-4 mr-2" />;
      case 'Video Response': return <VideoIcon className="h-4 w-4 mr-2" />;
      case 'Audio Recordings': return <AudioLines className="h-4 w-4 mr-2" />;
      case 'Essay Questions':
      case 'Short Answers':
      case 'Reflective Journals': return <FileText className="h-4 w-4 mr-2" />;
      default: return null;
    }
  }
};

export default StudentResults;