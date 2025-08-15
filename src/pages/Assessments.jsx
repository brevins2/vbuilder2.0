import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../utils/axiosInstance";
import { useAuth } from "../utils/AuthContext";
import { 
  Search, 
  Loader2,
  ClipboardList,
  Info,
  PlusCircle,
  ArrowDownUp
} from "lucide-react";

import {
  Card,
  CardContent
} from "../components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../components/ui/pagination";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import AssessmentCard from "../components/AssessmentCard";

const Assessments = () => {
  const [assessments, setAssessments] = useState([]);
  const [filteredAssessments, setFilteredAssessments] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage] = useState(6);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("dueDate");
  const [sortDirection, setSortDirection] = useState("asc");
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = user?.role;

  // Check if the current host is localhost
  const host = window.location.hostname;
  const vlearningLocation = host === 'localhost' ? 'http://localhost:3000' : 'https://vlearned.com';

  const fetchAssessments = async () => {
    try {
      setLoading(true);
      let response;
      
      if (role === 'Super Administrator') {
        response = await axiosInstance.get(`assessments`);
      } else if (role === 'Teacher') {
        response = await axiosInstance.get(`instructors/single-instructor/${user?.role_id}`);
      } else if (role === 'Administrator') {
        response = await axiosInstance.get(`assessments/organization/${user?.organizationId}`);
      } else if (role === 'Student') {
        response = await axiosInstance.get(`students/single-student/${user?.role_id}`);
      }
      
      let assessmentData = response?.data?.data || [];
      
      // Transform data if needed based on role
      if (role === 'Teacher') {
        assessmentData = response.data.data.subjects?.flatMap(subject => 
          subject.assessments?.map(assessment => ({
            ...assessment,
            subjectName: subject.name
          })) || []
        ) || [];
      } else if (role === 'Student') {
        assessmentData = response.data.data.subjects?.flatMap(subject => 
          subject.assessments?.filter(assessment => assessment.visibility)
            .map(assessment => ({
              ...assessment,
              subjectName: subject.name
            })) || []
        ) || [];
      }
      
      setAssessments(assessmentData);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch assessments:", error);
      setAssessments([]);
      setLoading(false);
    }
  };

  // Get assessment status
  const getAssessmentStatus = (dueDate, endDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const due_date = dueDate ? new Date(dueDate) : null;
    due_date?.setHours(0, 0, 0, 0);
    
    const end_date = endDate ? new Date(endDate) : null;
    end_date?.setHours(0, 0, 0, 0);

    if (due_date && today < due_date) {
      return "upcoming";
    } 
    else if (end_date && today > end_date) {
      return "past";
    } 
    else if (due_date && today.getTime() === due_date.getTime()) {
      return "today";
    } 
    else {
      return "ongoing";
    }
  };

  // Filter, sort and search assessments
  useEffect(() => {
    // First filter by status and search term
    let filtered = assessments.filter((assessment) => {
      // Apply status filter
      if (statusFilter !== "all") {
        const status = getAssessmentStatus(assessment.dueDate, assessment.endDate);
        if (status !== statusFilter.toLowerCase()) {
          return false;
        }
      }
      
      // Apply tab filter
      if (activeTab !== "all") {
        const status = getAssessmentStatus(assessment.dueDate, assessment.endDate);
        if (status !== activeTab) {
          return false;
        }
      }
      
      // Apply search term filter
      return assessment.name?.toLowerCase().includes(searchTerm.toLowerCase());
    });
    
    // Then sort the filtered results
    filtered.sort((a, b) => {
      // Handle sorting by different fields
      if (sortBy === "name") {
        return sortDirection === "asc" 
          ? (a.name || "").localeCompare(b.name || "")
          : (b.name || "").localeCompare(a.name || "");
      } 
      else if (sortBy === "dueDate") {
        const dateA = a.dueDate ? new Date(a.dueDate) : new Date(0);
        const dateB = b.dueDate ? new Date(b.dueDate) : new Date(0);
        return sortDirection === "asc" ? dateA - dateB : dateB - dateA;
      }
      else if (sortBy === "status") {
        const statusOrder = { "today": 0, "ongoing": 1, "upcoming": 2, "past": 3 };
        const statusA = getAssessmentStatus(a.dueDate, a.endDate);
        const statusB = getAssessmentStatus(b.dueDate, b.endDate);
        return sortDirection === "asc" 
          ? statusOrder[statusA] - statusOrder[statusB]
          : statusOrder[statusB] - statusOrder[statusA];
      }
      
      return 0;
    });
    
    setFilteredAssessments(filtered);
    // Reset to first page when filters change
    setPage(0);
  }, [assessments, searchTerm, statusFilter, sortBy, sortDirection, activeTab]);

  useEffect(() => {
    fetchAssessments();
  }, [role]);

  const handleChangePage = (newPage) => {
    setPage(newPage);
  };

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      // Toggle direction if clicking the same field
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      // Set new field and default to ascending
      setSortBy(field);
      setSortDirection("asc");
    }
  };

  const handlePreview = (id) => {
    if (role === 'Student') {
      window.open(`${vlearningLocation}/dashboard/student/courses/assessments/${id}/assessment`, '_blank');
    } else {
      window.open(`${vlearningLocation}/dashboard/${role.toLowerCase()}/courses/assessments/${id}/assessment`, '_blank');
    }
  };

  const handleEdit = (id) => {
    navigate(`/account/questions/${user?.role_id}/edit/${id}`);
  };

  const handleTake = (id) => {
    navigate(`/account/questions/${user?.role_id}/take/${id}`);
  };

  const handleDetails = (id) => {
    handlePreview(id);
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh] w-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Calculate pagination info
  const totalPages = Math.ceil(filteredAssessments.length / rowsPerPage);
  const startItem = page * rowsPerPage + 1;
  const endItem = Math.min((page + 1) * rowsPerPage, filteredAssessments.length);

  return (
    <div className="p-6 animate-in fade-in-50 duration-300">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <ClipboardList className="h-6 w-6 text-primary" /> 
          Assessments
        </h1>
        <p className="text-muted-foreground mt-1">
          {role === 'Student' 
            ? 'View and complete your assigned assessments'
            : 'Manage and monitor assessments for your organization'}
        </p>
      </div>

      {/* Platform Integration Info Card */}
      <Card className="mb-6 bg-muted/20 border border-muted">
        <CardContent className="p-4 flex items-start gap-3">
          <div className="bg-blue-100 text-blue-700 p-2 rounded-full flex-shrink-0">
            <Info className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-medium">Assessment Management System</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {role === 'Student' 
                ? 'You can view your assigned assessments here. Click on an assessment to view details or take it.'
                : 'Create and manage assessments here. View submissions and results in the VLearned platform.'}
            </p>
          </div>
        </CardContent>
      </Card>
      
      {/* Status Filter Tabs */}
      <Tabs 
        defaultValue="all" 
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full mb-6"
      >
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="today">Today</TabsTrigger>
          <TabsTrigger value="ongoing">Ongoing</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Search, Filter, and Sort Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6">
        <div className="relative flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search assessments..."
              value={searchTerm}
              onChange={handleSearch}
              className="pl-8 w-full"
            />
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <ArrowDownUp className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleSort("name")}>
                Name {sortBy === "name" && (sortDirection === "asc" ? "↑" : "↓")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort("dueDate")}>
                Due Date {sortBy === "dueDate" && (sortDirection === "asc" ? "↑" : "↓")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort("status")}>
                Status {sortBy === "status" && (sortDirection === "asc" ? "↑" : "↓")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {(role === 'Teacher' || role === 'Administrator') && (
          <Button 
            className="sm:w-auto w-full" 
            onClick={() => navigate("/account/questions/create")}
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Assessment
          </Button>
        )}
      </div>

      {/* Assessment Cards Grid */}
      {filteredAssessments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {filteredAssessments
            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            .map((assessment) => (
              <AssessmentCard
                key={assessment._id || assessment.assessment_id}
                assessment={assessment}
                currentRole={role}
                onPreview={handlePreview}
                onEdit={handleEdit}
                onTake={handleTake}
                onDetails={handleDetails}
              />
            ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
          <ClipboardList className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No assessments found</h3>
          <p className="text-muted-foreground mt-2 mb-6 max-w-md">
            {searchTerm || statusFilter !== 'all' || activeTab !== 'all'
              ? "Try adjusting your search or filter criteria"
              : role === 'Teacher'
                ? "Create your first assessment to get started"
                : "No assessments have been assigned to you yet"}
          </p>
          {role === 'Teacher' && (
            <Button onClick={() => navigate("/account/questions/create")}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Assessment
            </Button>
          )}
        </div>
      )}

      {/* Pagination */}
      {filteredAssessments.length > rowsPerPage && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{startItem}</span> to{" "}
            <span className="font-medium">{endItem}</span> of{" "}
            <span className="font-medium">{filteredAssessments.length}</span> assessments
          </div>

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  onClick={() => handleChangePage(Math.max(0, page - 1))}
                  disabled={page === 0}
                  className={page === 0 ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
              
              {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                // Logic to show pages around current page
                let pageNum = page;
                if (totalPages <= 5) {
                  pageNum = i;
                } else if (page < 2) {
                  pageNum = i;
                } else if (page > totalPages - 3) {
                  pageNum = totalPages - 5 + i;
                } else {
                  pageNum = page - 2 + i;
                }
                
                return (
                  <PaginationItem key={i}>
                    <PaginationLink 
                      isActive={pageNum === page}
                      onClick={() => handleChangePage(pageNum)}
                    >
                      {pageNum + 1}
                    </PaginationLink>
                  </PaginationItem>
                );
              })}
              
              {totalPages > 5 && page < totalPages - 3 && (
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
              )}
              
              <PaginationItem>
                <PaginationNext 
                  onClick={() => handleChangePage(Math.min(totalPages - 1, page + 1))}
                  disabled={page >= totalPages - 1}
                  className={page >= totalPages - 1 ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
};

export default Assessments; 