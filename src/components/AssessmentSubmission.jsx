import React from "react";
import PropTypes from "prop-types";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "./ui/card";
import { CheckCircle, XCircle, Clock, Calendar, Award, FileText, ExternalLink } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { cn } from "@/lib/utils";

const AssessmentSubmission = ({
  submission,
  onReviewSubmission,
  onDownloadCertificate,
  detailsUrl
}) => {
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";

    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isPassed = submission?.status === "Passed" ||
    (submission?.score && submission?.score >= 70);

  return (
    <Card className="w-full shadow-sm border overflow-hidden">
      {submission ? (
        <>
          {/* Status indicator strip at top */}
          <div className={cn(
            "h-1.5 w-full",
            isPassed ? "bg-success" : "bg-destructive"
          )} />

          <CardHeader className="pt-4 pb-2">
            <div className="flex justify-between items-center">
              <CardTitle className="text-lg font-medium">Assessment Results</CardTitle>
              <Badge variant={isPassed ? "success" : "destructive"}>
                {isPassed ? "Passed" : "Failed"}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-4 pb-2 space-y-4">
            {/* Score Indicator */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Score</span>
                <span className="font-medium">{submission.score || 0}%</span>
              </div>
              <Progress value={submission.score || 0} className="h-2" />
            </div>

            {/* Details */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Submitted:</span>
                <span className="font-medium">{formatDate(submission.dateSubmitted)}</span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Duration:</span>
                <span className="font-medium">{submission.duration || "N/A"}</span>
              </div>

              {submission.answeredQuestions && (
                <div className="flex items-center gap-2 text-sm">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Questions Answered:</span>
                  <span className="font-medium">{submission.answeredQuestions} of {submission.totalQuestions || '?'}</span>
                </div>
              )}
            </div>

            {/* Status Icon */}
            <div className="flex items-center justify-center py-2">
              {isPassed ? (
                <div className="rounded-full bg-success/10 p-3">
                  <CheckCircle className="text-success h-7 w-7" />
                </div>
              ) : (
                <div className="rounded-full bg-destructive/10 p-3">
                  <XCircle className="text-destructive h-7 w-7" />
                </div>
              )}
            </div>
          </CardContent>

          <CardFooter className="px-4 pt-2 pb-4 flex flex-col sm:flex-row gap-2 border-t bg-muted/20">
            <Button
              variant="outline"
              onClick={onReviewSubmission}
              className="flex-1 gap-1"
            >
              <FileText className="h-4 w-4" />
              Review Answers
            </Button>

            {isPassed && onDownloadCertificate && (
              <Button
                onClick={onDownloadCertificate}
                className="flex-1 gap-1"
              >
                <Award className="h-4 w-4" />
                Certificate
              </Button>
            )}

            {detailsUrl && (
              <Button
                variant="secondary"
                onClick={() => window.open(detailsUrl, '_self')}
                className="flex-1 gap-1"
              >
                <ExternalLink className="h-4 w-4" />
                Full Details
              </Button>
            )}
          </CardFooter>
        </>
      ) : (
        <CardContent className="p-6 text-center">
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="rounded-full bg-muted p-3">
              <Clock className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h3 className="font-medium">No Submission</h3>
              <p className="text-sm text-muted-foreground">
                You have not submitted your answers yet.
              </p>
            </div>
            <Button variant="outline" className="mt-2" onClick={onReviewSubmission}>
              Go to Assessment
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
};

AssessmentSubmission.propTypes = {
  submission: PropTypes.shape({
    score: PropTypes.number,
    status: PropTypes.string,
    dateSubmitted: PropTypes.string,
    duration: PropTypes.string,
    answeredQuestions: PropTypes.number,
    totalQuestions: PropTypes.number
  }),
  onReviewSubmission: PropTypes.func.isRequired,
  onDownloadCertificate: PropTypes.func,
  detailsUrl: PropTypes.string
};

export default AssessmentSubmission; 