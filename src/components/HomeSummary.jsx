import React, { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import axiosInstance from '../utils/axiosInstance';
import { useAuth } from '../utils/AuthContext';
import { Users, ClipboardList, BookOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const HomeSummary = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [userCount, setUserCount] = useState(0);
  const [studentCount, setStudentCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const role = user?.role;

  const fetchUserCounts = async () => {
    try {
      const response = await axiosInstance.get(`organizations/single_organization/${user?.organizationId}`);

      setUserCount(response.data.data.admins.length + response.data.data.students.length + response.data.data.teachers.length);
      setStudentCount(response.data.data.students.length);
    } catch (error) {
      console.error('Error fetching user counts:', error.response);
    }
  };

  const fetchQuizzes = async () => {
    try {
      let assessements = [];
      let response;

      if (user.role === 'superAdmin') {
        response = await axiosInstance.get(`assessments`);
        assessements = response.data.data;
      } else if (user.role === 'Teacher') {
        response = await axiosInstance.get(`instructors/single-instructor/${user?.role_id}`);
        assessements = response.data.data.subjects.assessments || [];
      } else if (user.role === 'Administrator') {
        response = await axiosInstance.get(`assessments/organization/${user?.organizationId}`);
        assessements = response.data.data || [];
      } else if (user.role === 'Student') {
        response = await axiosInstance.get(`students/single-student/${user?.role_id}`);

        response.data.data.subjects.forEach((subject) => {
          subject?.assessments.forEach(() => {
            assessements.push(subject.assessments[0])
          })
        })
      }

      setQuizzes(assessements);
    } catch (error) {
      if (error.response.data.error === "No assessments found for this organization") {
        setQuizzes([])
      } else {
        console.error('Error fetching quizzes:', error);
      }
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.all([
        fetchUserCounts(),
        fetchQuizzes()
      ]);
      setLoading(false);
    };
    
    fetchData();
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold tracking-tight">Summary</h2>
      
      <div className="grid gap-4 md:grid-cols-3">
        {(role === 'Administrator' || role === 'Teacher') && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {role === 'Administrator' ? 'Total Users' : 'Students'}
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">
                  {role === 'Administrator' ? userCount : role === 'Teacher' ? studentCount : 0}
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                {role === 'Administrator' 
                  ? 'All users in organization' 
                  : 'Students under your supervision'}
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
              <div className="text-2xl font-bold">{quizzes.length}</div>
            )}
            <p className="text-xs text-muted-foreground">
              Total available assessments
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Learning Progress</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">
                {role === 'Student' ? `${Math.floor(Math.random() * 100)}%` : '-'}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              {role === 'Student' 
                ? 'Your current learning progress' 
                : 'Average completion rate'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HomeSummary;
