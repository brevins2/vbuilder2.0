import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronLeft, FileText, Users, Calendar, CircleCheck, CircleX, Download, Copy } from 'lucide-react';
import Footer from '../components/Footer';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../utils/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "../components/ui/dialog";
import { ScrollArea } from '@/components/ui/scroll-area';

const Submissions = () => {
  const { QUIZ_ID, USER_ID } = useParams();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState([]);
  const [quizDetails, setQuizDetails] = useState(null);
  const [students, setStudents] = useState({});
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [instructor, setInstructor] = useState('');
  const [trainees, setTrainees] = useState([]);
  const [activeTab, setActiveTab] = useState("submissions");
  const [error, setError] = useState(null);

  const getStudentDetails = useCallback(async (id) => {
    if (!id) return null;
    try {
      const res = await axiosInstance.get(`students/single-student/${id}`);
      return res.data?.data || null;
    } catch (err) {
      console.error(`Error fetching student ${id}:`, err);
      return null;
    }
  }, []);

  const fetchStudentNames = useCallback(async (submissions) => {
    if (!submissions?.length) return;

    try {
      const uniqueIds = [...new Set(submissions.map(s => s.student_id).filter(Boolean))];
      const studentMap = {};

      await Promise.all(uniqueIds.map(async (id) => {
        const student = await getStudentDetails(id);
        studentMap[id] = student?.name || 'Unknown Student';
      }));

      setStudents(prev => ({ ...prev, ...studentMap }));
    } catch (err) {
      setStudents(null)
    }
  }, [getStudentDetails]);

  const fetchStudentsOfSubject = useCallback(async (subjectId, subs) => {
    if (!subjectId || !user?.organizationId) return;

    try {
      const { data } = await axiosInstance.post(
        `subjects/subjectInstructorAndStudents/${subjectId}/${user.organizationId}`
      );

      setInstructor(data.data?.instructors?.[0]?.name || 'Unknown Instructor');

      const updatedStudents = data.data?.students?.map(student => ({
        ...student,
        submitted: subs.some(s => s.student_id === student.student_id),
      })) || [];

      setTrainees(updatedStudents);
    } catch (err) {
      setTrainees([]);
    }
  }, [user?.organizationId]);

  const fetchSubmissions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data } = await axiosInstance.get(`assessments/${QUIZ_ID}`);
      const quiz = data?.data || null;

      if (!quiz) {
        throw new Error('No quiz data returned');
      }

      setQuizDetails(quiz);

      const quizSubs = quiz.theSubmissions || [];
      setSubmissions(quizSubs);

      await fetchStudentNames(quizSubs);

      if (quiz.subject_id) {
        await fetchStudentsOfSubject(quiz.subject_id, quizSubs);
      }
    } catch (err) {
      setError('Failed to load submissions. Please try again later.');
      setSubmissions([]);
      setQuizDetails(null);
    } finally {
      setLoading(false);
    }
  }, [QUIZ_ID, fetchStudentNames, fetchStudentsOfSubject]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const openModal = (submission) => {
    setSelectedSubmission(submission);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedSubmission(null);
  };

  const calculatePercentage = useCallback((submission) => {
    if (!quizDetails?.questions?.length) {
      return null;
    }

    const total = quizDetails.questions.reduce((acc, q) => acc + (q.score || 0), 0);
    if (total <= 0) return null;

    const obtained = submission?.answers?.reduce((acc, a) => acc + (a.score || 0), 0) || 0;
    return Math.min(100, ((obtained / total) * 100).toFixed(2));
  }, [quizDetails]);

  const getInitials = useCallback((name) => {
    if (!name) return 'NA';
    return name
      .split(' ')
      .map(part => part[0]?.toUpperCase() || '')
      .join('')
      .slice(0, 2);
  }, []);

  const formatDate = useCallback((dateString) => {
    if (!dateString) return "N/A";

    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Invalid Date";

      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return "N/A";
    }
  }, []);

  const submissionStats = useMemo(() => {
    if (!submissions.length) return null;

    const submittedCount = submissions.length;
    const passedCount = submissions.filter(sub => {
      const percent = calculatePercentage(sub);
      return percent !== null && parseFloat(percent) >= 70;
    }).length;

    return {
      submittedCount,
      passedCount,
      passRate: submittedCount > 0 ? ((passedCount / submittedCount) * 100).toFixed(1) : 0
    };
  }, [submissions, calculatePercentage]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="animate-spin mb-4">
          <svg className="h-12 w-12 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        </div>
        <p className="text-muted-foreground">Loading submissions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <CircleX className="h-12 w-12 text-destructive mb-4" />
        <h3 className="text-lg font-medium mb-2">{error}</h3>
        <Button variant="outline" onClick={fetchSubmissions}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[84vh]">
      <div className="flex-grow bg-background px-4 py-6">
        <Card className="shadow-sm border">
          <CardHeader className="flex flex-row items-center justify-between px-6">
            <div>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                {quizDetails?.name || 'Assessment'} - Submissions
              </CardTitle>
              <CardDescription className="mt-1 text-[14px]">
                Instructor: <b>{instructor}</b>
                {submissionStats && (
                  <span className="ml-4">
                    {submissionStats.submittedCount} submitted • {submissionStats.passedCount} passed • {submissionStats.passRate}% pass rate
                  </span>
                )}
              </CardDescription>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link to={`/account/questions/${USER_ID}`}>
                  <ChevronLeft className="h-4 w-4 mr-2" /> Back to Assessments
                </Link>
              </Button>
            </div>
          </CardHeader>

          <Separator />

          <Tabs defaultValue="submissions" value={activeTab} onValueChange={setActiveTab} className="p-6">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="submissions">
                <FileText className="h-4 w-4 mr-2" /> Submissions
              </TabsTrigger>
              <TabsTrigger value="students">
                <Users className="h-4 w-4 mr-2" /> Student Status
              </TabsTrigger>
            </TabsList>

            <TabsContent value="submissions" className="pt-4">
              {submissions.length === 0 ? (
                <div className="text-center p-12 bg-muted/20 rounded-lg border border-dashed">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No submissions yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Students haven&apos;t submitted any answers for this assessment yet.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {submissions.map((submission) => {
                    const studentName = students[submission.student_id] || 'Unknown Student';
                    const scorePercent = calculatePercentage(submission);
                    const rawScore = submission?.score;
                    const isPassed = scorePercent !== null ? parseFloat(scorePercent) >= 70 : null;
                    const scoreDisplay = scorePercent !== null
                      ? `${scorePercent}%`
                      : rawScore !== undefined ? `${rawScore}%` : 'N/A';

                    return (
                      <Card key={submission.submission_id} className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer" onClick={() => openModal(submission)}>
                        <div className={`h-0.5 w-full ${isPassed ? 'bg-success' : 'bg-destructive'}`} />
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <Avatar className="h-10 w-10 border">
                              <AvatarFallback>{getInitials(studentName)}</AvatarFallback>
                            </Avatar>
                            <Badge variant={isPassed ? "success" : "destructive"}>
                              {isPassed ? "Passed" : "Failed"}
                            </Badge>
                          </div>
                          <CardTitle className="text-sm font-medium mt-2">
                            {studentName}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="py-2 space-y-3">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            <span>{formatDate(submission.submittedAt)}</span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-muted-foreground">Score</span>
                              <span className="font-medium">{scoreDisplay}</span>
                            </div>

                            {scorePercent !== null && (
                              <Progress
                                value={parseFloat(scorePercent)}
                                className="h-1.5"
                                indicatorClassName={isPassed ? 'bg-success' : 'bg-destructive'}
                              />
                            )}
                          </div>
                        </CardContent>
                        <CardFooter className="pt-2 pb-3 flex justify-end border-t bg-muted/10">
                          <Button variant="ghost" size="sm">
                            View Details
                          </Button>
                        </CardFooter>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            <TabsContent value="students" className="pt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-medium">Submission Status</CardTitle>
                  <CardDescription>
                    Status of all students assigned to this assessment
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {trainees.length > 0 ? (
                    <div className="space-y-2">
                      {trainees.map((trainee) => (
                        <div key={trainee.student_id} className="flex items-center justify-between p-3 rounded-md hover:bg-muted/50 transition-colors">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 border">
                              <AvatarFallback>{getInitials(trainee.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{trainee.name}</p>
                              <p className="text-xs text-muted-foreground">{trainee.email}</p>
                            </div>
                          </div>

                          <div className='flex flex-wrap gap-2'>
                            <Badge variant={trainee.submitted ? "success" : "outline"} className="flex items-center gap-1">
                              {trainee.submitted ? (
                                <>
                                  <CircleCheck className="h-3 w-3" /> Submitted
                                </>
                              ) : (
                                <>
                                  <CircleX className="h-3 w-3" /> Pending
                                </>
                              )}
                            </Badge>
                            {user.role === 'Teacher' && (
                              <Link to={`/account/questions/pending-marking/${QUIZ_ID}/${trainee.student_id}`} className='text-[12px] border rounded p-1 px-3 hover:bg-muted transition-colors'>
                                Do manual marking
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2">No students assigned</h3>
                      <p className="text-muted-foreground">
                        There are no students assigned to this assessment.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </Card>
      </div>

      {/* Submission Details Modal */}
      <Dialog open={modalOpen} onOpenChange={closeModal}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold flex items-center">
              Submission Details -
              <span className="text-primary ml-2">
                {selectedSubmission ? students[selectedSubmission.student_id] || 'Student' : ''}
              </span>
            </DialogTitle>
            <DialogDescription>
              {selectedSubmission && `Submitted on ${formatDate(selectedSubmission.submittedAt)}`}
            </DialogDescription>
          </DialogHeader>

          {selectedSubmission && (
            <>
              <div className="flex items-center justify-between py-3 px-6 bg-muted/20 rounded-md">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12 border">
                    <AvatarFallback>
                      {getInitials(students[selectedSubmission.student_id])}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-medium">
                      {students[selectedSubmission.student_id] || 'Unknown Student'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(selectedSubmission.submittedAt)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">Final Score</div>
                  <div className="text-2xl font-bold text-primary">
                    {(() => {
                      const scorePercent = calculatePercentage(selectedSubmission);
                      const rawScore = selectedSubmission?.score;
                      return scorePercent !== null
                        ? `${scorePercent}%`
                        : rawScore !== undefined ? `${rawScore}%` : 'N/A';
                    })()}
                  </div>
                </div>
              </div>

              <ScrollArea className="mt-4 flex-1 pr-4">
                <div className="space-y-4">
                  {quizDetails?.questions?.map((question, index) => {
                    const userAnswer = selectedSubmission?.answers?.find(
                      a => a.question_id === question.question_id
                    );
                    const isCorrect = userAnswer?.score > 0;

                    return (
                      <Card key={question.question_id} className={`border ${isCorrect ? 'border-success/40' : 'border-destructive/40'}`}>
                        <CardHeader className="pb-2">
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-base font-medium">
                              Question {index + 1}
                            </CardTitle>
                            <Badge variant={isCorrect ? "success" : "destructive"}>
                              {isCorrect ? "Correct" : "Incorrect"}
                            </Badge>
                          </div>
                          <CardDescription className="mt-1 whitespace-pre-line">
                            {question.question}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="pb-2 space-y-3">
                          {question.options?.map((option) => {
                            const isSelected = userAnswer?.selectedOption === option;
                            const isAnswer = option === question.answer;

                            return (
                              <div
                                key={option}
                                className={`p-3 rounded-md text-sm flex items-center justify-between
                                  ${isSelected && isAnswer ? 'bg-success/10 border border-success/30' :
                                    isSelected ? 'bg-destructive/10 border border-destructive/30' :
                                      isAnswer ? 'bg-muted border border-success/30' : 'bg-muted/40 border border-muted'}`}
                              >
                                <div>{option}</div>
                                <div>
                                  {isSelected && isAnswer && <CircleCheck className="h-4 w-4 text-success" />}
                                  {isSelected && !isAnswer && <CircleX className="h-4 w-4 text-destructive" />}
                                  {!isSelected && isAnswer && <Check className="h-4 w-4 text-success" />}
                                </div>
                              </div>
                            );
                          })}
                        </CardContent>
                        <CardFooter className="pt-2 text-xs text-muted-foreground border-t">
                          Score: {userAnswer?.score || 0} of {question.score}%
                        </CardFooter>
                      </Card>
                    );
                  })}
                </div>
              </ScrollArea>

              <DialogFooter className="gap-2 flex">
                <Button variant="outline" onClick={closeModal}>
                  Close
                </Button>
                <Button variant="outline">
                  <Copy className="h-4 w-4 mr-2" /> Export Results
                </Button>
                <Button>
                  <Download className="h-4 w-4 mr-2" /> Download Report
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <div className="w-full my-4">
        <Footer />
      </div>
    </div>
  );
};

export default Submissions;