import React from 'react';
import PropTypes from 'prop-types';
import Footer from '../components/Footer';
// import PageTitle from '../components/PageTitle';
import Chatbot from '../components/ChatBot';
// import CourseCreationAiForm from '../components/CourseCreationAiForm';

const AiAssistant = ({ role }) => {
  return (
    <div className="flex flex-col min-h-[84vh]">
      <div className="flex-grow">
        <div className="md:px-4">
          <Chatbot />
          {/* <CourseCreationAiForm /> */}
        </div>
      </div>

      {/* Footer */}
      <div className="w-full my-4">
        <Footer />
      </div>
    </div>
  );
};

AiAssistant.propTypes = {
  role: PropTypes.string.isRequired,
};

export default AiAssistant;
