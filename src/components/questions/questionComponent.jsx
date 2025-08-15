import React, { useState } from 'react';

const QuestionComponent = ({ initialQuestions }) => {
  const [questions, setQuestions] = useState(initialQuestions);
  const [editingIndex, setEditingIndex] = useState(null);
  const [newQuestion, setNewQuestion] = useState({ text: '', type: 'Multiple Choice (MCQ)', options: [] });

  const handleEdit = (index) => {
    setEditingIndex(index);
    setNewQuestion({ ...questions[index] });
  };

  const handleSave = () => {
    const updatedQuestions = [...questions];
    if (editingIndex !== null) {
      updatedQuestions[editingIndex] = newQuestion;
    } else {
      updatedQuestions.push(newQuestion);
    }
    setQuestions(updatedQuestions);
    setNewQuestion({ text: '', type: 'Multiple Choice (MCQ)', options: [] });
    setEditingIndex(null);
  };

  const handleDelete = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index, value) => {
    const updatedOptions = [...newQuestion.options];
    updatedOptions[index] = value;
    setNewQuestion({ ...newQuestion, options: updatedOptions });
  };

  const addOption = () => {
    setNewQuestion({ ...newQuestion, options: [...newQuestion.options, ''] });
  };

  const removeOption = (index) => {
    setNewQuestion({
      ...newQuestion,
      options: newQuestion.options.filter((_, i) => i !== index),
    });
  };

  return (
    <div>
      <h2>Questions</h2>
      <ul>
        {questions.map((q, index) => (
          <li key={index}>
            <p>Q: {q.text} ({q.type})</p>
            {q.type === 'Multiple Choice (MCQ)' && (
              <ul>
                {q.options.map((option, i) => (
                  <li key={i}>{option}</li>
                ))}
              </ul>
            )}
            <button onClick={() => handleEdit(index)}>Edit</button>
            <button onClick={() => handleDelete(index)}>Delete</button>
          </li>
        ))}
      </ul>

      <h2>{editingIndex !== null ? 'Edit Question' : 'Add Question'}</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
      >
        <div>
          <label>Question Text:</label>
          <input
            type="text"
            value={newQuestion.text}
            onChange={(e) => setNewQuestion({ ...newQuestion, text: e.target.value })}
          />
        </div>
        <div>
          <label>Question Type:</label>
          <select
            value={newQuestion.type}
            onChange={(e) => setNewQuestion({ ...newQuestion, type: e.target.value, options: [] })}
          >
            <option value="Multiple Choice (MCQ)">Multiple Choice (MCQ)</option>
            <option value="True/False">True/False</option>
            <option value="Essay Questions">Essay Questions</option>
            <option value="Short Answers">Short Answers</option>
            <option value="Fill in the Blanks">Fill in the Blanks</option>
            <option value="Crosswords and Puzzles">Crosswords and Puzzles</option>
            <option value="Interactive Simulations">Interactive Simulations</option>
            <option value="Peer Review Assignments">Peer Review Assignments</option>
            <option value="Case Studies">Case Studies</option>
            <option value="Project-Based Assignments">Project-Based Assignments</option>
          </select>
        </div>
        {newQuestion.type === 'Multiple Choice (MCQ)' && (
          <div>
            <h4>Options</h4>
            {newQuestion.options.map((option, index) => (
              <div key={index}>
                <input
                  type="text"
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                />
                <button type="button" onClick={() => removeOption(index)}>
                  Remove
                </button>
              </div>
            ))}
            <button type="button" onClick={addOption}>Add Option</button>
          </div>
        )}
        <button type="submit">Save</button>
      </form>
    </div>
  );
};

export default QuestionComponent;
