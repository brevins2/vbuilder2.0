import React, { useEffect, useState, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../utils/AuthContext';
import { Search, Pencil, Trash2, Eye, FileText, RefreshCcw, Clock, CalendarDays, Plus, Filter, AlertTriangle } from 'lucide-react';
import Cookies from 'js-cookie'

import Footer from '../components/Footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "../components/ui/pagination";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../components/ui/alert-dialog";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";

const ASSESSMENT_STATUS = {
  UPCOMING: 'upcoming',
  CURRENT: 'current',
  OVERDUE: 'overdue'
};

const STATUS_BADGE_CONFIG = {
  [ASSESSMENT_STATUS.UPCOMING]: { variant: 'secondary', label: 'Upcoming' },
  [ASSESSMENT_STATUS.CURRENT]: { variant: 'warning', label: 'Ongoing' },
  [ASSESSMENT_STATUS.OVERDUE]: { variant: 'outline', label: 'Past' }
};

const PLAN_CONFIG = {
  'Free Forever': { maxAssessments: 50, description: 'Up to 50 assessments per month' },
  'Starter': { maxAssessments: 200, description: 'Up to 200 assessments per month' },
  'Premium': { maxAssessments: Infinity, description: 'Unlimited assessments' },
  'Pro': { maxAssessments: Infinity, description: 'Unlimited assessments' }
};

const QuestionsSetting = ({ role, packageDetails }) => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const { USER_ID } = useParams();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [quizToDelete, setQuizToDelete] = useState(null);
  const [studentProgress, setStudentProgress] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [activeStatus, setActiveStatus] = useState("all");
  const [currentMonthAssessments, setCurrentMonthAssessments] = useState(0);

  const fetchQuizzesAndProgress = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      const endpoints = {
        Student: `assessments/student/${user.role_id}`,
        Teacher: `assessments/instructor/${user.role_id}`,
        Administrator: `assessments/organization/${user.organizationId}`,
        'Super Administrator': 'assessments'
      };

      const endpoint = endpoints[role] || endpoints.Student;
      const quizzesResponse = await axiosInstance.get(endpoint);
      const quizzesData = quizzesResponse.data?.data || [];

      setQuizzes(quizzesData);

      if (role === 'Student') {
        const progressPromises = quizzesData.map(async quiz => {
          try {
            const response = await axiosInstance.get(
              `assessments/${quiz.assessment_id}/submissions/${user.role_id}`
            );
            return { quizId: quiz.assessment_id, progress: response.data?.data };
          } catch (error) {
            return { quizId: quiz.assessment_id, progress: null };
          }
        });

        const progressResults = await Promise.all(progressPromises);
        const progressData = progressResults.reduce((acc, { quizId, progress }) => {
          if (progress) acc[quizId] = progress;
          return acc;
        }, {});

        setStudentProgress(progressData);
      }

      // Count current month assessments
      const currentDate = new Date();
      const currentMonthAssessmentsCount = quizzesData.filter(quiz => {
        if (!quiz.dueDate) return false;
        const quizDate = new Date(quiz.dueDate);
        return quizDate.getMonth() === currentDate.getMonth() &&
          quizDate.getFullYear() === currentDate.getFullYear();
      }).length;

      setCurrentMonthAssessments(currentMonthAssessmentsCount);
    } catch (err) {
      setError('Failed to load assessments. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [role, user]);

  useEffect(() => {
    fetchQuizzesAndProgress();
  }, [fetchQuizzesAndProgress]);

  const handleDeleteQuiz = async () => {
    if (!quizToDelete) return;

    try {
      await axiosInstance.post(`assessments/delete-assessment/${quizToDelete}`);
      setQuizzes(prev => prev.filter(quiz => quiz.assessment_id !== quizToDelete));
      toast.success('Assessment deleted successfully!');
    } catch (err) {
      toast.error('Failed to delete the assessment. Please try again.');
    } finally {
      setIsModalOpen(false);
      setQuizToDelete(null);
    }
  };

  const getAssessmentStatus = useCallback((quiz) => {
    const now = new Date();
    const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const dueDate = quiz.dueDate ? new Date(quiz.dueDate) : null;
    const endDate = quiz.endDate ? new Date(quiz.endDate) : null;

    if (!dueDate) return ASSESSMENT_STATUS.CURRENT;

    // Compare dates (ignoring time)
    const dueDateOnly = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
    const endDateOnly = endDate ? new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()) : null;

    if (currentDate < dueDateOnly) return ASSESSMENT_STATUS.UPCOMING;
    if (endDateOnly && currentDate > endDateOnly) return ASSESSMENT_STATUS.OVERDUE;

    // Check time constraints if on the same day
    if (currentDate.getTime() === dueDateOnly.getTime() && quiz.startTime) {
      const [startHours, startMinutes] = quiz.startTime.split(':').map(Number);
      const startTime = new Date(currentDate);
      startTime.setHours(startHours, startMinutes);

      if (now < startTime) return ASSESSMENT_STATUS.UPCOMING;
    }

    if (endDateOnly && currentDate.getTime() === endDateOnly.getTime() && quiz.endTime) {
      const [endHours, endMinutes] = quiz.endTime.split(':').map(Number);
      const endTime = new Date(currentDate);
      endTime.setHours(endHours, endMinutes);

      if (now > endTime) return ASSESSMENT_STATUS.OVERDUE;
    }

    return ASSESSMENT_STATUS.CURRENT;
  }, []);

  const formatTime = useCallback((time) => {
    if (!time) return 'Not set';
    const [hour, minute] = time.split(':');
    const formattedHour = hour % 12 || 12;
    const amPm = hour < 12 ? 'AM' : 'PM';
    return `${formattedHour}:${minute} ${amPm}`;
  }, []);

  const formatDate = useCallback((dateString) => {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }, []);

  const filteredQuizzes = useMemo(() => {
    return quizzes.filter(quiz => {
      // Search filter
      if (searchQuery && !quiz.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }

      // Status filter
      if (activeStatus !== 'all') {
        const status = getAssessmentStatus(quiz);
        if (status !== activeStatus) return false;
      }

      return true;
    });
  }, [quizzes, searchQuery, activeStatus, getAssessmentStatus]);

  // Pagination
  const paginatedQuizzes = useMemo(() => {
    const startIdx = page * rowsPerPage;
    return filteredQuizzes.slice(startIdx, startIdx + rowsPerPage);
  }, [filteredQuizzes, page, rowsPerPage]);

  const totalPages = useMemo(() => Math.ceil(filteredQuizzes.length / rowsPerPage), [filteredQuizzes, rowsPerPage]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setPage(0);
  };

  const handleRowsPerPageChange = (value) => {
    setRowsPerPage(value);
    setPage(0);
  };

  const handleStatusChange = (status) => {
    setActiveStatus(status);
    setPage(0);
  };

  const getBadgeColor = (name) => {
    if (!name) return 'default';
    const lowerName = name.toLowerCase();
    if (lowerName.includes('free')) return 'secondary';
    if (lowerName.includes('premium')) return 'warning';
    if (lowerName.includes('pro')) return 'success';
    return 'default';
  };

  const renderStudentActions = (quiz) => {
    const progress = studentProgress[quiz.assessment_id];
    const status = getAssessmentStatus(quiz);

    if (progress) {
      const isPassed = progress.status === 'Passed';
      return (
        <>
          <Badge variant={isPassed ? "success" : "destructive"} className="mr-2">
            {progress.score}%
          </Badge>
          <Button variant="outline" size="icon" className="h-7 w-7" asChild>
            <Link to={`/account/user/${user.user}/quiz/${quiz.assessment_id}/my-results`} title="View Results">
              <Eye className="h-4 w-4" />
            </Link>
          </Button>
          {quiz.allowRedo && (
            <Button variant="outline" size="icon" className="h-7 w-7" asChild>
              <Link to={`/account/user/${user.user}/quiz/${quiz.assessment_id}/redo`} onClick={() => Cookies.set('redo', true)} title="Retake Quiz">
                <RefreshCcw className="h-4 w-4" />
              </Link>
            </Button>
          )}
        </>
      );
    }

    if (status === ASSESSMENT_STATUS.CURRENT) {
      return (
        <Button variant="default" size="sm" className="h-7 px-2 text-xs" asChild>
          <Link to={`/account/user/${user.user}/quiz/${quiz.assessment_id}`}>
            Take Assessment
          </Link>
        </Button>
      );
    }

    const Icon = status === ASSESSMENT_STATUS.UPCOMING ? Clock : AlertTriangle;
    return (
      <Button variant="outline" size="sm" disabled className="h-7 px-2 text-xs w-full">
        <Icon className="mr-1.5 h-3 w-3" />
        {STATUS_BADGE_CONFIG[status].label}
      </Button>
    );
  };

  const renderTeacherAdminActions = (quiz) => (
    <>
      {role === 'Teacher' && (
        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => navigate(`/account/user/questions/${USER_ID}/quiz/${quiz.assessment_id}/edit`)} title="Edit Assessment">
          <Pencil className="h-4 w-4" />
        </Button>
      )}
      <Button variant="outline" size="sm" className="h-7 px-2 text-xs" asChild>
        <Link to={`/account/questions/${USER_ID}/quiz/${quiz.assessment_id}/submissions`}>
          <FileText className="h-3 w-3 mr-1" />
          <span>Submissions</span>
        </Link>
      </Button>
      <Button variant="outline" size="sm" className="h-7 px-2 text-xs" asChild>
        <Link to={`/account/user/questions/${USER_ID}/quiz/${quiz.assessment_id}/view`}>
          <FileText className="h-3 w-3 mr-1" />
          <span>View</span>
        </Link>
      </Button>
      <Button variant="destructive" size="icon" onClick={() => openDeleteModal(quiz.assessment_id)}>
        <Trash2 className="h-4 w-4" />
      </Button>
    </>
  );

  const openDeleteModal = (quizId) => {
    setQuizToDelete(quizId);
    setIsModalOpen(true);
  };

  const renderPaginationItems = () => {
    const items = [];
    const maxVisiblePages = 5;
    let startPage = 0;
    let endPage = totalPages - 1;

    if (totalPages > maxVisiblePages) {
      startPage = Math.max(0, page - Math.floor(maxVisiblePages / 2));
      endPage = startPage + maxVisiblePages - 1;

      if (endPage >= totalPages) {
        endPage = totalPages - 1;
        startPage = endPage - maxVisiblePages + 1;
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <PaginationItem key={i}>
          <PaginationLink isActive={i === page} onClick={() => setPage(i)}>
            {i + 1}
          </PaginationLink>
        </PaginationItem>
      );
    }

    return items;
  };

  return (
    <div className="flex flex-col w-full min-h-[84vh]">
      <div className="flex-grow w-full bg-background p-3 lg:p-6">
        <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="lg:text-2xl font-bold tracking-tight flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              Assessment Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Create, manage, and track assessments for your organization
            </p>
          </div>

          {role === 'Teacher' && (
            <Button onClick={() => navigate(`/account/questionType/${USER_ID}`)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Assessment
            </Button>
          )}
        </div>

        {/* Package Usage Card */}
        {(role === 'Teacher' || role === 'Administrator') && packageDetails && (
          <Card className="mb-6 border-t-4" style={{ borderTopColor: `hsl(var(--${getBadgeColor(packageDetails.name)}))` }}>
            <CardHeader className="pb-2">
              <div className="flex justify-between">
                <div>
                  <CardTitle className="text-lg font-medium">Assessment Usage</CardTitle>
                  <CardDescription>
                    Current plan: <Badge variant={getBadgeColor(packageDetails.name)}>{packageDetails.name}</Badge>
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="bg-muted/30 p-3 rounded-md flex-1">
                  <div className="text-sm text-muted-foreground">Assessments this month</div>
                  <div className="text-2xl font-bold mt-1">{currentMonthAssessments}</div>
                  {PLAN_CONFIG[packageDetails.name]?.maxAssessments !== Infinity && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {PLAN_CONFIG[packageDetails.name]?.maxAssessments - currentMonthAssessments} assessments remaining
                    </div>
                  )}
                </div>

                <div className="bg-muted/30 p-3 rounded-md flex-1">
                  <div className="text-sm text-muted-foreground">Plan Features</div>
                  <div className="mt-1 text-sm">
                    {PLAN_CONFIG[packageDetails.name]?.description || 'Please subscribe to create assessments'}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Status Filter Tabs */}
        <Tabs defaultValue="all" value={activeStatus} onValueChange={handleStatusChange} className="mb-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value={ASSESSMENT_STATUS.UPCOMING}>Upcoming</TabsTrigger>
            <TabsTrigger value={ASSESSMENT_STATUS.CURRENT}>Ongoing</TabsTrigger>
            <TabsTrigger value={ASSESSMENT_STATUS.OVERDUE}>Past</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Search and Filter */}
        <div className="flex items-center mb-4 gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Search assessments..." value={searchQuery} onChange={handleSearchChange} className="pl-8" />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {[5, 10, 25].map(num => (
                <DropdownMenuItem key={num} onClick={() => handleRowsPerPageChange(num)} className={rowsPerPage === num ? "bg-accent" : ""}>
                  Show {num} per page {rowsPerPage === num && "✓"}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Loading/Error/Empty States */}
        {loading ? (
          <div className="flex justify-center items-center h-60">
            <div className="animate-spin mr-2">
              <svg className="h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <span className="text-muted-foreground">Loading assessments...</span>
          </div>
        ) : error ? (
          <Card className="border-destructive">
            <CardContent className="p-6 text-center">
              <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h2 className="text-lg font-medium mb-2">Error Loading Assessments</h2>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button onClick={fetchQuizzesAndProgress} variant="outline">
                <RefreshCcw className="mr-2 h-4 w-4" />
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : quizzes.length === 0 ? (
          <Card className="border-destructive">
            <CardContent className="p-6 text-center">
              <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h2 className="text-lg font-medium mb-2">No Assessments Found</h2>
              <p className="text-muted-foreground mb-4">
                {role === 'Teacher' ?
                  "You haven't created any assessments yet." :
                  "No assessments are available at this time."}
              </p>
              {role === 'Teacher' && (
                <Button onClick={() => navigate(`/account/questionType/${USER_ID}`)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Assessment
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Scrollable Table Container */}
            <div className='w-[calc(100vw-60px)] lg:w-full overflow-x-scroll'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12 text-center">#</TableHead>
                    <TableHead className="min-w-60 lg:w-full">Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="min-w-32 lg:w-full">Start Date</TableHead>
                    <TableHead className="min-w-32 lg:w-full">End Date</TableHead>
                    {user.organizationType === 'School' && (
                      <>
                        <TableHead>Start Time</TableHead>
                        <TableHead>End Time</TableHead>
                      </>
                    )}
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedQuizzes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={user.organizationType === 'School' ? 8 : 6} className="text-center h-24">
                        <div className="flex flex-col items-center justify-center text-muted-foreground">
                          <Search className="h-8 w-8 mb-2" />
                          <p>No matching assessments found</p>
                          <p className="text-sm">Try adjusting your search</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedQuizzes.map((quiz, index) => {
                      const status = getAssessmentStatus(quiz);
                      const badgeConfig = STATUS_BADGE_CONFIG[status] || STATUS_BADGE_CONFIG[ASSESSMENT_STATUS.CURRENT];

                      return (
                        <TableRow key={quiz.assessment_id}>
                          <TableCell className="text-center font-medium">{page * rowsPerPage + index + 1}</TableCell>
                          <TableCell className="font-medium">{quiz.name}</TableCell>
                          <TableCell>
                            <Badge variant={badgeConfig.variant}>
                              {badgeConfig.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <CalendarDays className="h-3 w-3 text-muted-foreground" />
                              <span>{formatDate(quiz.dueDate)}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <CalendarDays className="h-3 w-3 text-muted-foreground" />
                              <span>{formatDate(quiz.endDate)}</span>
                            </div>
                          </TableCell>
                          {user.organizationType === 'School' && (
                            <>
                              <TableCell>{formatTime(quiz.startTime)}</TableCell>
                              <TableCell>{formatTime(quiz.endTime)}</TableCell>
                            </>
                          )}
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {role === 'Student'
                                ? renderStudentActions(quiz)
                                : (role === 'Teacher' || role === 'Administrator')
                                  ? renderTeacherAdminActions(quiz)
                                  : null}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {filteredQuizzes.length > 0 && (
              <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-muted-foreground">
                  Showing <span className="font-medium">{Math.min(page * rowsPerPage + 1, filteredQuizzes.length)}</span> to{" "}
                  <span className="font-medium">{Math.min((page + 1) * rowsPerPage, filteredQuizzes.length)}</span> of{" "}
                  <span className="font-medium">{filteredQuizzes.length}</span> assessments
                </div>

                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => setPage(Math.max(0, page - 1))}
                        disabled={page === 0}
                        className={page === 0 ? "pointer-events-none opacity-50" : ""}
                      />
                    </PaginationItem>

                    {renderPaginationItems()}

                    <PaginationItem>
                      <PaginationNext
                        onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                        disabled={page >= totalPages - 1}
                        className={page >= totalPages - 1 ? "pointer-events-none opacity-50" : ""}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        )}

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Assessment</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this assessment? This action cannot be undone and all associated data will be permanently lost.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteQuiz} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="w-full my-4">
        <Footer />
      </div>
    </div>
  );
};

QuestionsSetting.propTypes = {
  role: PropTypes.string.isRequired,
  packageDetails: PropTypes.shape({
    name: PropTypes.string,
    description: PropTypes.string
  })
};

export default React.memo(QuestionsSetting);