import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { BadgePlus, BadgeCheck, CalendarClock, CreditCard, Loader2 } from 'lucide-react';

import Footer from '../components/Footer';
import HomePage from '../components/HomePage';
import HomeCharts from '../components/HomeCharts';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../utils/AuthContext';
import axiosInstance from '../utils/axiosInstance';
import SubscriptionCardContainer from '@/components/SubscriptionCardContainerCurrent';
import { usePayment } from '@/utils/PaymentContext';

// VBuilder package styles
const vbuilderPackageStyles = {
  default: { color: 'primary', icon: <BadgeCheck className="h-5 w-5 mr-2" />, description: 'Custom features' },
  basic: { color: 'success', icon: <BadgePlus className="h-5 w-5 mr-2" />, description: 'Basic features for getting started' },
  professional: { color: 'info', icon: <BadgeCheck className="h-5 w-5 mr-2" />, description: 'Advanced features for professionals' },
  enterprise: { color: 'warning', icon: <BadgeCheck className="h-5 w-5 mr-2" />, description: 'Enterprise features and support' },
};

const getVBuilderPackageStyle = (name) => {
  const lowerCaseName = name?.toLowerCase() || '';
  if (lowerCaseName.includes('enterprise')) return vbuilderPackageStyles.enterprise;
  if (lowerCaseName.includes('professional')) return vbuilderPackageStyles.professional;
  if (lowerCaseName.includes('basic')) return vbuilderPackageStyles.basic;
  return vbuilderPackageStyles.default;
};

// Tailwind color mappings
const badgeColorVariants = {
  primary: 'primary',
  secondary: 'secondary',
  success: 'success',
  info: 'info',
  warning: 'warning',
  danger: 'danger',
  default: 'default'
};

const bgColorClasses = {
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  success: 'bg-success',
  info: 'bg-info',
  warning: 'bg-warning',
  danger: 'bg-danger',
  default: 'bg-slate-500'
};

const Home = ({ role }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const organizationId = user?.organizationId;
  const {
    payments,
    monthlyAssessments,
    isAssessmentLimitExceeded,
    currentPackageName,
    currentPackageId,
    allowedLimit,
    isSubscriptionActive,
  } = usePayment();

  const [loadingSubscription, setLoadingSubscription] = useState(true);
  const [subscriptionDetails, setSubscriptionDetails] = useState(null);
  const [subscriptionError, setSubscriptionError] = useState('');
  const [showSubscriptions, setShowSubscriptions] = useState(false);

  useEffect(() => {
    const fetchSubscription = async () => {
      if (!organizationId) {
        setLoadingSubscription(false);
        return;
      }

      setLoadingSubscription(true);
      setSubscriptionError('');

      try {
        const response = await axiosInstance.get(`/payments/currentorganization/${organizationId}`);
        const payments = response.data?.data || [];
        const vbuilderSub = payments.find(
          (p) => p.product_line === 'vbuilder' && p.status === 'active'
        );

        if (vbuilderSub) {
          setSubscriptionDetails({
            name: vbuilderSub.plan_name,
            description: '',
            status: vbuilderSub.status === 'active',
            nextBilling: vbuilderSub.end_at
              ? new Date(vbuilderSub.end_at).toLocaleDateString()
              : 'N/A',
          });
        } else {
          setSubscriptionDetails(null);
        }
      } catch (err) {
        setSubscriptionError('Failed to load subscription status.');
        setSubscriptionDetails(null);
      } finally {
        setLoadingSubscription(false);
      }
    };

    fetchSubscription();
  }, [organizationId]);

  const currentPackageStyle = subscriptionDetails
    ? getVBuilderPackageStyle(subscriptionDetails.name)
    : null;
  const badgeVariant = currentPackageStyle
    ? badgeColorVariants[currentPackageStyle.color] || 'default'
    : 'default';
  const headerBgClass = currentPackageStyle
    ? bgColorClasses[currentPackageStyle.color] || bgColorClasses.default
    : bgColorClasses.default;

  return (
    <div className="flex flex-col w-full min-h-[84vh] px-4">
      <div className="flex-grow w-full h-full bg-background p-3 rounded-md">
        <HomePage />
        <HomeCharts />

        {(role === 'Administrator' || role === 'Teacher') && (
          <div className="mt-10 mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <CreditCard className="h-5 w-5 mr-2 text-primary" />
              VBuilder Subscription Status
            </h2>

            {loadingSubscription ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                Loading status...
              </div>
            ) : subscriptionError ? (
              <Card className="overflow-hidden">
                <section className="flex items-center justify-between p-5">
                  <CardTitle className="text-purple-900">Vbuilder Basic Package</CardTitle>
                  <Button onClick={() => setShowSubscriptions(!showSubscriptions)}>{showSubscriptions ? 'Hide subscription' : 'Scubscribe now'}</Button>
                </section>
                <CardContent>
                  {currentPackageName === 'Basic' ?
                    <p className="text-purple-700">
                      You are on a Free package, visit the core to upgrade your subscription
                    </p>
                  :
                    <p className="text-black">
                      You are Vbuilder <b>{currentPackageName}</b> package, is still <b>pending activation</b>. Please be patient with use as we work on the activation process. If it takes longer than usual, please contact us at <a href="mailto:support@vlearned.com" className="text-blue-500">support@vlearned.com</a>.
                    </p>
                  }
                </CardContent>

                {showSubscriptions && <div>
                  <SubscriptionCardContainer ORGANIZATION_ID={organizationId} onClose={() => setShowSubscriptions(false)} />
                </div>}
              </Card>
            ) : subscriptionDetails && currentPackageStyle ? (
              <Card className="overflow-hidden">
                <div className={`h-1.5 w-full ${headerBgClass}`} />
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-medium">
                      {subscriptionDetails.name}
                    </CardTitle>
                    <Badge variant={badgeVariant}>
                      {subscriptionDetails.status ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <CardDescription className="flex items-center text-sm">
                    {currentPackageStyle.icon}
                    {currentPackageStyle.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 pb-2">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <CalendarClock className="h-4 w-4 mr-2" />
                    Renews on: {subscriptionDetails.nextBilling || 'N/A'}
                  </div>
                </CardContent>

                <CardFooter className="flex justify-end gap-3 pt-4 border-t bg-muted/20">
                  <Button
                    variant="outline"
                    onClick={() => navigate('/account/subscription')}
                  >
                    Manage Subscription
                  </Button>
                  <Button onClick={() => navigate('/account/subscription')}>
                    View More Plans
                  </Button>
                </CardFooter>
              </Card>
            ) : (
              <Card className="overflow-hidden">
                <CardHeader>
                  <CardTitle>No Active VBuilder Subscription</CardTitle>
                  <CardDescription>
                    Subscribe to VBuilder to unlock more features.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    You don&apos;t have an active VBuilder plan. Upgrade now!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>

      <div className="w-full my-4">
        <Footer />
      </div>
    </div>
  );
};

Home.propTypes = {
  role: PropTypes.string.isRequired,
};

export default Home;
