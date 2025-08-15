import React from "react";
import PropTypes from "prop-types";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "./ui/card";
import { 
  Calendar, 
  Clock, 
  FileText, 
  Settings, 
  Users, 
  AlarmClock,
  GraduationCap,
  Eye,
  Lock,
  AlertTriangle
} from "lucide-react";
import { Badge } from "./ui/badge";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Separator } from "./ui/separator";
import AssessmentSubmission from "./AssessmentSubmission";

const AssessmentDetails = ({
  assessment,
  submission,
  onReviewSubmission,
  onDownloadCertificate,
  isTeacher
}) => {
  if (!assessment) return null;
  
  // Helper functions
  const formatDate = (dateString) => {
    if (!dateString) return "Not set";
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric'
    });
  };
  
  const timeAsPMAM = (time) => {
    if (!time) return 'Not set';
    const hours = parseInt(time.substr(0, 2));
    const minutes = time.substr(3, 2);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const adjustedHours = hours % 12 || 12;

    return `${adjustedHours}:${minutes} ${ampm}`;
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
      return { label: "Upcoming", variant: "secondary" };
    } 
    else if (end_date && today > end_date) {
      return { label: "Past", variant: "outline" };
    } 
    else if (due_date && today.getTime() === due_date.getTime()) {
      return { label: "Today", variant: "success" };
    } 
    else {
      return { label: "Ongoing", variant: "warning" };
    }
  };
  
  const status = getAssessmentStatus(assessment.dueDate, assessment.endDate);
  
  return (
    <div className="space-y-6">
      {/* Assessment Header */}
      <Card>
        <CardHeader className="relative">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl font-bold">
                {assessment.name}
              </CardTitle>
              <CardDescription className="mt-2 flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                {assessment.type || 'Standard'} Assessment
                {assessment.subjectName && (
                  <>
                    <span className="mx-1">•</span>
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    {assessment.subjectName}
                  </>
                )}
              </CardDescription>
            </div>
            <Badge variant={status.variant}>{status.label}</Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <span className="font-medium">Assigned Date:</span>
                <span>{formatDate(assessment.dueDate)}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <span className="font-medium">End Date:</span>
                <span>{formatDate(assessment.endDate)}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                <span className="font-medium">Time Range:</span>
                <span>{timeAsPMAM(assessment.startTime)} - {timeAsPMAM(assessment.endTime)}</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <AlarmClock className="h-4 w-4 text-primary" />
                <span className="font-medium">Time Limit:</span>
                <span>{assessment.timeLimit ? `${assessment.timeLimit} minutes` : 'No limit'}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-primary" />
                <span className="font-medium">Visibility:</span>
                <span>{assessment.visibility ? 'Visible to students' : 'Hidden from students'}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary" />
                <span className="font-medium">Access Code:</span>
                <span>{assessment.accessCode || 'None'}</span>
              </div>
            </div>
          </div>
          
          {assessment.instructions && (
            <div className="mt-4 pt-4 border-t">
              <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-primary" />
                Instructions:
              </h3>
              <p className="text-sm text-muted-foreground whitespace-pre-line">
                {assessment.instructions}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Tabs for different sections */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
          {isTeacher && <TabsTrigger value="settings">Settings</TabsTrigger>}
        </TabsList>
        
        <TabsContent value="overview" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Assessment Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2 p-4 bg-muted/30 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-sm">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="font-medium">Questions</span>
                    </div>
                    <span className="text-lg font-bold">{assessment.questionCount || '?'}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Total number of questions in this assessment
                  </p>
                </div>
                
                <div className="flex flex-col gap-2 p-4 bg-muted/30 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-primary" />
                      <span className="font-medium">Participants</span>
                    </div>
                    <span className="text-lg font-bold">{assessment.participantCount || '0'}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Number of students who have access to this assessment
                  </p>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h3 className="text-sm font-medium mb-2">Passing Criteria</h3>
                <div className="flex items-center gap-2 text-sm">
                  <Badge variant="outline" className={cn(
                    "font-normal",
                    assessment.passingScore >= 70 ? "bg-success/10 text-success" : ""
                  )}>
                    {assessment.passingScore || 70}% or higher
                  </Badge>
                  <span className="text-muted-foreground">required to pass this assessment</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="results" className="mt-4">
          <AssessmentSubmission
            submission={submission}
            onReviewSubmission={onReviewSubmission}
            onDownloadCertificate={onDownloadCertificate}
          />
        </TabsContent>
        
        {isTeacher && (
          <TabsContent value="settings" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Assessment Settings
                </CardTitle>
                <CardDescription>
                  Configure assessment options and permissions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  To modify assessment settings, use the Edit button on the assessment card.
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};

AssessmentDetails.propTypes = {
  assessment: PropTypes.shape({
    name: PropTypes.string.isRequired,
    type: PropTypes.string,
    subjectName: PropTypes.string,
    dueDate: PropTypes.string,
    endDate: PropTypes.string,
    startTime: PropTypes.string,
    endTime: PropTypes.string,
    timeLimit: PropTypes.number,
    visibility: PropTypes.bool,
    accessCode: PropTypes.string,
    instructions: PropTypes.string,
    questionCount: PropTypes.number,
    participantCount: PropTypes.number,
    passingScore: PropTypes.number
  }).isRequired,
  submission: PropTypes.object,
  onReviewSubmission: PropTypes.func.isRequired,
  onDownloadCertificate: PropTypes.func,
  isTeacher: PropTypes.bool
};

export default AssessmentDetails; 