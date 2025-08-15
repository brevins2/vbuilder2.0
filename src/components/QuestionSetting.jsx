import PropTypes from 'prop-types';
import AllQuestions from './AllQuestions';

const QuestionSetting = ({ role }) => {
  return (
    <div className="p-4 bg-white rounded-lg">
      <AllQuestions role={role} />
    </div>
  );
};

QuestionSetting.propTypes = {
  role: PropTypes.string.isRequired,
};

export default QuestionSetting;
