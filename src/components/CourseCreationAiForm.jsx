import React, { useState } from 'react';
import { Card } from '@mui/material';

function CourseCreationAiForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sections, setSections] = useState([{ title: '', lessons: [], quizzes: [] }]);
  const [quizzes, setQuizzes] = useState('');

  const handleAddSection = () => {
    setSections([...sections, { title: '', lessons: [], quizzes: [] }]);
  };

  const handleAddLesson = (sectionIndex) => {
    const updatedSections = sections.map((section, index) => {
      if (index === sectionIndex) {
        section.lessons.push('');
      }
      return section;
    });
    setSections(updatedSections);
  };

  const handleAddQuiz = (sectionIndex) => {
    const updatedSections = sections.map((section, index) => {
      if (index === sectionIndex) {
        section.quizzes.push({ question: '', answers: [], correctAnswer: '' });
      }
      return section;
    });
    setSections(updatedSections);
  };

  const handleQuizOptionChange = (e) => {
    setQuizzes(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const courseData = {
      title,
      description,
      sections,
      quizzes
    };
  };

  return (
    <Card className="w-full p-4 m-4 mx-auto bg-white rounded-lg shadow-lg p-z">
      <h1 className="mb-4 text-xl font-bold">Create Course</h1>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block mb-2 text-gray-700">Course Title</label>
          <input
            type="text"
            className="w-full p-2 border rounded"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2 text-gray-700">Course Description</label>
          <textarea
            className="w-full p-2 border rounded"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Auto-generated description..."
          />
        </div>

        <div className="mb-4">
          <h2 className="mb-2 text-lg font-bold">Course Structure</h2>
          {sections.map((section, sectionIndex) => (
            <div key={sectionIndex} className="mb-4">
              <h3 className="mb-2 font-bold text-md">Section {sectionIndex + 1}</h3>
              <input
                type="text"
                className="w-full mb-2 p-2 border rounded"
                placeholder="Section Title"
                value={section.title}
                onChange={(e) => {
                  const updatedSections = [...sections];
                  updatedSections[sectionIndex].title = e.target.value;
                  setSections(updatedSections);
                }}
              />
              <button
                className="mb-2 text-blue-500"
                onClick={() => handleAddLesson(sectionIndex)}
                type="button"
              >
                Add Lesson
              </button>
              {section.lessons.map((lesson, lessonIndex) => (
                <div key={lessonIndex} className="mb-2">
                  <input
                    type="text"
                    className="w-full p-2 border rounded"
                    placeholder={`Lesson ${lessonIndex + 1}`}
                  />
                </div>
              ))}

              {/* Add quizzes if "quiz in each section" is selected */}
              {quizzes === 'each' && (
                <div>
                  <button
                    className="mt-2 mb-2 text-blue-500"
                    onClick={() => handleAddQuiz(sectionIndex)}
                    type="button"
                  >
                    Add Quiz to Section {sectionIndex + 1}
                  </button>
                  {section.quizzes.map((quiz, quizIndex) => (
                    <div key={quizIndex} className="mb-2 p-2 border rounded">
                      <input
                        type="text"
                        className="w-full mb-2 p-2 border rounded"
                        placeholder={`Quiz ${quizIndex + 1} Question`}
                      />
                      <input
                        type="text"
                        className="w-full mb-2 p-2 border rounded"
                        placeholder="Answer Options (Comma separated)"
                      />
                      <input
                        type="text"
                        className="w-full p-2 border rounded"
                        placeholder="Correct Answer"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          <button
            className="py-1 p-3 text-white hover:text-black bg-button hover:bg-orange-400 rounded"
            onClick={handleAddSection}
            type="button"
          >
            Add Section
          </button>
        </div>

        <div className="mb-4">
          <h2 className="mb-2 text-lg font-bold">Quiz Options</h2>
          <div className="flex items-center">
            <input
              type="radio"
              id="quizEachSection"
              name="quiz"
              value="each"
              onChange={handleQuizOptionChange}
            />
            <label className="ml-2" htmlFor="quizEachSection">Quiz in Each Section</label>
          </div>
          <div className="flex items-center">
            <input
              type="radio"
              id="quizLastSection"
              name="quiz"
              value="last"
              onChange={handleQuizOptionChange}
            />
            <label className="ml-2" htmlFor="quizLastSection">Quiz in Last Section</label>
          </div>
          <div className="flex items-center">
            <input
              type="radio"
              id="noQuiz"
              name="quiz"
              value="none"
              onChange={handleQuizOptionChange}
            />
            <label className="ml-2" htmlFor="noQuiz">No Quiz</label>
          </div>
        </div>

        {/* Add quiz to the last section if selected */}
        {quizzes === 'last' && sections.length > 0 && (
          <div>
            <h3 className="mb-2 font-bold text-md">Quiz in Last Section</h3>
            <button
              className="mt-2 mb-2 bg-button hover:bg-orange-700 text-white hover:text-black"
              onClick={() => handleAddQuiz(sections.length - 1)}
              type="button"
            >
              Add Quiz to Last Section
            </button>
            {sections[sections.length - 1].quizzes.map((quiz, quizIndex) => (
              <div key={quizIndex} className="mb-2 p-2 border rounded">
                <input
                  type="text"
                  className="w-full mb-2 p-2 border rounded"
                  placeholder={`Quiz ${quizIndex + 1} Question`}
                />
                <input
                  type="text"
                  className="w-full mb-2 p-2 border rounded"
                  placeholder="Answer Options (Comma separated)"
                />
                <input
                  type="text"
                  className="w-full p-2 border rounded"
                  placeholder="Correct Answer"
                />
              </div>
            ))}
          </div>
        )}

        <div className='w-full flex justify-center items-center'>
          <button className="py-1 p-3 text-white hover:text-black bg-button hover:bg-orange-400 rounded" type="submit">
          Submit Course
        </button>
        </div>
      </form>
    </Card>
  );
}

export default CourseCreationAiForm;
