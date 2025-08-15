import React, { useEffect, useState } from 'react';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../utils/AuthContext';
import { Users, ClipboardList, Clipboard } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const HomeAnalytics = () => {
  const [userCounts, setUserCounts] = useState(0);
  const [quizCount, setQuizCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [typeCount, setTypeCount] = useState({
    manual: 0,
    ai: 0
  })
  const { user } = useAuth();

  // Fetch user counts
  const fetchUserCounts = async () => {
    try {
      const response = await axiosInstance.get(`organizations/counts/${user?.organizationId}`);
      const counts = user.role === 'Teacher' ? response.data.data.students : response.data.data.administrators + response.data.data.students + response.data.data.instructors;
      setUserCounts(counts);
    } catch (error) {
      console.error('Error fetching user counts:', error);
      setUserCounts(0);
    }
  };

  // Fetch quizzes based on role
  const fetchQuizzes = async () => {
    let response;
    let assessment_count;
    let assessmentType
    try {
      if (user.role === 'superAdmin') {
        response = await axiosInstance.get(`assessments`);
        assessment_count = response.data.data.length;
      } else if (user.role === 'Teacher') {
        response = await axiosInstance.post(`auth/summary/${user.user}`, { role: user.role });
        assessment_count = response.data.assessments.length;
      } else if (user.role === 'Administrator') {
        if(user.organizationId) {
          response = await axiosInstance.get(`assessments/organization/${user.organizationId}`);
          assessment_count = response.data.data.length;
          const manual = response.data.data.filter((assessment) => assessment.type === 'Manual')
          const ai = response.data.data.filter((assessment) => assessment.type === 'AI')
          assessmentType = { manual: manual.length, ai: ai.length };
          setTypeCount(assessmentType);
        } else {
          assessment_count = 0;
        }
      } else if (user.role === 'Student') {
        response = await axiosInstance.post(`auth/summary/${user.user}`, { role: user.role });
        assessment_count = response.data.assessments.length;
      }

      setQuizCount(assessment_count);
    } catch (error) {
      setQuizCount(0);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      if (user.organizationId) await fetchUserCounts();
      if (user.role) await fetchQuizzes();
      setLoading(false);
    };
    
    fetchData();
  }, [user]);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold tracking-tight">Analytics Overview</h2>
      
      <div className="grid gap-4 md:grid-cols-2">
        {(user.role === 'Administrator' || user.role === 'Teacher') && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {user.role === 'Administrator' ? 'Total Users' : 'Students'}
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">{userCounts}</div>
              )}
              <p className="text-xs text-muted-foreground">
                {user.role === 'Administrator' 
                  ? 'All users in your organization' 
                  : 'Students you manage'}
              </p>
            </CardContent>
          </Card>
        )}

        {(user.role === 'Administrator') && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Assessments Type counts
              </CardTitle>
              <Clipboard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-xl font-semibold">
                  Manual: {typeCount.manual} <br/>
                  AI: {typeCount.ai}
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Assessment generation types
              </p>
            </CardContent>
          </Card>
        )}
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assessments</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">{quizCount}</div>
            )}
            <p className="text-xs text-muted-foreground">
              {user.role === 'Student' 
                ? 'Your assigned assessments' 
                : 'Total assessments available'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HomeAnalytics;
