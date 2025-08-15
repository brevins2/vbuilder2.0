import React, { useEffect, useState } from 'react';
import Footer from '../components/Footer';
import QuestionToggleButtons from '../components/QuestionToggleButtons';
import { useAuth } from '../utils/AuthContext';
import { usePayment } from '../utils/PaymentContext';
import axiosInstance from '../utils/axiosInstance';

const QuestionTypePage = ({ role }) => {
  const { user } = useAuth();
  const { allowedLimit, currentPackageName, questionTypes, isSubscriptionActive, refresh } = usePayment();

  const [currentMonthAssessments, setCurrentMonthAssessments] = useState(0);

  useEffect(() => {
    if (!role || !user?.organizationId) return;

    const fetchCurrentMonthAssessments = async () => {
      try {
        const res = await axiosInstance.get(
          `/assessments/organization/${user.organizationId}/monthly`
        );
        setCurrentMonthAssessments(res.data?.data?.length || 0);
      } catch (err) {
        setCurrentMonthAssessments(0);
      }
    };

    fetchCurrentMonthAssessments();
  }, [role, user]);

  const getBadgeColor = (name) => {
    switch (name) {
      case 'Basic': return '#7754a3';
      case 'Professional': return 'gold';
      case 'Enterprise': return 'green';
      default: return '#c60000';
    }
  };

  return (
    <div className="flex flex-col w-full min-h-[84vh]">
      <div className="flex-grow w-full h-full text-black m-4">
        <div className='p-4 bg-white rounded-lg'>
          <h2 className='text-bold my-4 text-lg'>Create Assessment</h2>

          {/* Limit status */}
          <div className="mb-6 p-3 text-white rounded" style={{ backgroundColor: getBadgeColor(currentPackageName) }}>
            Your are subscribed under <b>{currentPackageName}</b> package which is <b>{isSubscriptionActive ? 'active' : 'pending activation'}</b>.
            Assessments this month under <b>{isSubscriptionActive ? currentPackageName : 'Vbuilder Basic plan'}</b> : {currentMonthAssessments} /{' '}
            {isSubscriptionActive ? allowedLimit === Infinity ? 'Unlimited' : allowedLimit : 50}. {'    '}
            {isSubscriptionActive ? allowedLimit !== Infinity && (
              <>
                {' '}
                {allowedLimit - currentMonthAssessments} left.
              </>
            ):
            <>50 of the Basic plan</>
            }
          </div>

          <QuestionToggleButtons
            currentMonthAssessments={currentMonthAssessments}
            allowedLimit={allowedLimit}
            organizationType={user.organizationType}
            allowedQuestions={questionTypes}
            currentPackage={currentPackageName}
            subscriptionActive={isSubscriptionActive}
            callbackFunc={refresh}
          />
        </div>
      </div>

      <div className="w-full my-4">
        <Footer />
      </div>
    </div>
  );
};

export default QuestionTypePage;
