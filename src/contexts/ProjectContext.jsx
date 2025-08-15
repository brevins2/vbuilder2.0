import React, { createContext, useContext, useState } from 'react';
import PropTypes from 'prop-types';
import { v4 as uuidv4 } from 'uuid';

const ProjectContext = createContext();

export const ProjectProvider = ({ children }) => {
  const [questions, setQuestions] = useState([]);
  const [users, setUsers] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [courses, setCourses] = useState([]);

  const addQuestion = (question, answers, correctAnswer) => {
    const newQuestion = {
      id: uuidv4(),
      question,
      answers,
      correctAnswer,
    };
    setQuestions((prevQuestions) => [...prevQuestions, newQuestion]);
  };

  const addCourse = (courseName) => {
    const newCourse = {
      id: uuidv4(),
      courseName,
      questions: [],
    };
    setCourses((prevCourses) => [...prevCourses, newCourse]);
  };

  const addQuestionToCourse = (courseId, question) => {
    setCourses((prevCourses) =>
      prevCourses.map((course) =>
        course.id === courseId
          ? { ...course, questions: [...course.questions, question] }
          : course,
      ),
    );
  };

  // New helper functions for managing state
  const removeQuestion = (question_id) => {
    setQuestions((prevQuestions) => prevQuestions.filter(q => q.id !== question_id));
  };

  const updateQuestion = (question_id, updatedQuestionData) => {
    setQuestions((prevQuestions) => 
      prevQuestions.map(q => q.id === question_id ? { ...q, ...updatedQuestionData } : q)
    );
  };

  const removeUser = (userId) => {
    setUsers((prevUsers) => prevUsers.filter(u => u.id !== userId));
  };

  const removeOrganization = (organizationId) => {
    setOrganizations((prevOrganizations) => prevOrganizations.filter(org => org.id !== organizationId));
  };

  const removeCourse = (courseId) => {
    setCourses((prevCourses) => prevCourses.filter(c => c.id !== courseId));
  };

  return (
    <ProjectContext.Provider
      value={{
        questions,
        users,
        organizations,
        courses,
        addQuestion,
        addUser: (userData) =>
          setUsers((prevUsers) => [...prevUsers, userData]),
        addOrganization: (organizationData) =>
          setOrganizations((prevOrganizations) => [
            ...prevOrganizations,
            organizationData,
          ]),
        addCourse,
        addQuestionToCourse,
        removeQuestion,
        updateQuestion,
        removeUser,
        removeOrganization,
        removeCourse,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

ProjectProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useProjects = () => useContext(ProjectContext);
