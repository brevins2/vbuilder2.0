import { useEffect, useState } from "react";
import clsx from "clsx";
import PropTypes from "prop-types";
import { Check, XCircle, CheckCircle2, Package, BadgeCheck, Loader2, AlertTriangle } from "lucide-react";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { ToastContainer } from "react-toastify";

import axiosInstance from "@/utils/axiosInstance";
import CustomModal from "./modal/CustomModal";
import Getways from "./getways";
import { getExchangeRate } from "@/utils/currencyUtils";
import CurrencyCodes from "@/utils/countrycodes";
import currencySymbols from "@/utils/currencySymbols";

const SubscriptionCardContainer = ({
    ORGANIZATION_ID,
    onClose,
    current_package = "",
}) => {
    const [error, setError] = useState("");
    const [subscriptionPlans, setSubscriptionPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [paymentPlanDetails, setPaymentPlanDetails] = useState(null);
    const [openGetway, setOpenGetway] = useState(false);
    const [organization, setOrganization] = useState(null);
    const [userCurrency, setUserCurrency] = useState("USD");

    const detectUserCurrency = async () => {
        try {
            const res = await axiosInstance.get("/geoip");
            const detectedCurrency = CurrencyCodes[res.data.country_code] || CurrencyCodes[res.data.country] || "USD";
            setUserCurrency(detectedCurrency);
        } catch {
            setUserCurrency("USD");
        }
    };


    const handleSubscribe = (plan) => {
        setPaymentPlanDetails(plan);
        setOpenGetway(true);
    };

    const handleCloseGetway = () => {
        setOpenGetway(false);
        setPaymentPlanDetails(null);
    };

    const fetchSubscriptionPlans = async () => {
        setLoading(true);
        setError("");
        try {
            const { data } = await axiosInstance.get("/subscriptions/plans?productLine=vbuilder");

            const convertedPlans = await Promise.all(
                data.map(async (plan) => {
                    if (!plan.price) return plan;

                    const baseAmount = plan.price.unit_amount / 100; // convert cents to dollars
                    const baseCurrency = plan.price.currency.toUpperCase();

                    // Convert if needed
                    let convertedAmount = baseAmount;
                    if (baseCurrency !== userCurrency) {
                        convertedAmount = await getExchangeRate(
                            baseCurrency,
                            userCurrency,
                            baseAmount
                        );
                    }

                    return {
                        ...plan,
                        price: {
                            ...plan.price,
                            unit_amount: Math.round(convertedAmount), // rounded for display
                            currency: userCurrency,
                        },
                    };
                })
            );

            console.log("Converted Plans:", convertedPlans);
            setSubscriptionPlans(convertedPlans);
        } catch (err) {
            setError(
                err.response?.data?.error ||
                "Failed to fetch subscription plans. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        detectUserCurrency();
    }, []);

    useEffect(() => {
        if (userCurrency) {
            fetchSubscriptionPlans();
            fetchOrganizationDetails();
        }
    }, [ORGANIZATION_ID, userCurrency]);

    const fetchOrganizationDetails = async () => {
        if (!ORGANIZATION_ID) return setOrganization(null);
        try {
            const { data } = await axiosInstance.get(
                `organizations/single_organization/${ORGANIZATION_ID}`
            );
            setOrganization(data.data);
        } catch {
            setOrganization(null);
        }
    };

    const getPlanColor = (planName) =>
    ({
        Premium: "amber",
        Pro: "blue",
        Starter: "green",
        "Free Forever": "purple",
    }[planName] || "slate");

    useEffect(() => {
        fetchSubscriptionPlans();
        fetchOrganizationDetails();
    }, [ORGANIZATION_ID]);

    // No org ID → warning UI
    if (!ORGANIZATION_ID) {
        return (
            <div className="bg-background/80 backdrop-blur-sm p-4 md:p-8 rounded-xl shadow-lg w-full max-w-6xl mx-auto max-h-[85vh] overflow-y-auto">
                <Header onClose={onClose} />
                <Alert className="mb-6 bg-amber-50 border-amber-200 text-amber-800">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    <AlertDescription>
                        Organization information is required to view subscription plans.
                        Please select an organization first.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="bg-background/80 backdrop-blur-sm p-4 md:p-8 w-full mx-auto max-h-[100vh] overflow-y-auto">
            {error && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {loading ? (
                <LoadingState />
            ) : subscriptionPlans.length === 0 ? (
                <Alert className="mb-6 bg-amber-50 border-amber-200 text-amber-800">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    <AlertDescription>
                        No subscription plans available at the moment. Please try again
                        later.
                    </AlertDescription>
                </Alert>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                    {subscriptionPlans
                        .map((plan) => {
                            const isCurrentPlan = plan.name === current_package;
                            const color = getPlanColor(plan.name);
                            const hasPriceData = plan.price?.unit_amount;

                            return (
                                <Card
                                    key={plan.id}
                                    className={clsx(
                                        "overflow-hidden transition-all duration-200 hover:shadow-md flex flex-col min-h-[36rem]",
                                        isCurrentPlan &&
                                        `border-${color}-400 shadow-${color}-100/50 dark:border-${color}-700`
                                    )}
                                >
                                    {isCurrentPlan && (
                                        <div
                                            className={`bg-${color}-500 text-white text-xs font-medium py-1.5 text-center`}
                                        >
                                            CURRENT PLAN
                                        </div>
                                    )}

                                    <CardHeader
                                        className={clsx(
                                            "pb-3 px-6",
                                            isCurrentPlan && `bg-${color}-50 dark:bg-${color}-900/10`
                                        )}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="space-y-1">
                                                <CardTitle
                                                    className={`text-${color}-600 dark:text-${color}-400 flex items-center text-xl`}
                                                >
                                                    {plan.name}
                                                    {isCurrentPlan && (
                                                        <BadgeCheck className="ml-1.5 h-5 w-5" />
                                                    )}
                                                </CardTitle>
                                                {plan.price?.interval && (
                                                    <Badge
                                                        variant="outline"
                                                        className={`text-${color}-600 border-${color}-200 bg-${color}-50 dark:bg-${color}-900/20 dark:border-${color}-800/30`}
                                                    >
                                                        {plan.price.interval}
                                                    </Badge>
                                                )}
                                            </div>
                                            <div className={`px-2.5 py-1 rounded-full bg-${color}-100 dark:bg-${color}-900/30`}>
                                                <Package
                                                    className={`h-5 w-5 text-${color}-500 dark:text-${color}-400`}
                                                />
                                            </div>
                                        </div>
                                    </CardHeader>

                                    <CardContent className="pt-6 px-6 flex-grow">
                                        <div className="text-center mb-6">
                                            {hasPriceData ? (
                                                <div className="inline-flex items-baseline">
                                                    <span className="text-3xl font-extrabold tracking-tight">
                                                        {currencySymbols[plan.price.currency?.toUpperCase()] || plan.price.currency}
                                                    </span>
                                                    <span className="text-4xl font-extrabold tracking-tight">
                                                        {plan.price.unit_amount}
                                                    </span>
                                                    <span className="ml-1 text-sm font-medium text-muted-foreground">
                                                        /{plan.price.interval}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-lg font-medium text-muted-foreground">
                                                    Contact for pricing
                                                </span>
                                            )}
                                        </div>

                                        <Separator className="my-4" />

                                        <ul className="space-y-3 py-2">
                                            {plan.description
                                                ?.split(",")
                                                .map((feature, i) => (
                                                    <li key={i} className="flex items-start">
                                                        <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 mr-2.5 flex-shrink-0" />
                                                        <span className="text-sm">{feature.trim()}</span>
                                                    </li>
                                                ))}
                                        </ul>
                                    </CardContent>

                                    <CardFooter className="p-6 mt-auto">
                                        <Button
                                            className={clsx(
                                                "w-full cursor-pointer",
                                                isCurrentPlan
                                                    ? "opacity-50 cursor-not-allowed"
                                                    : {
                                                        Premium:
                                                            "bg-amber-500 hover:bg-amber-600",
                                                        Pro: "bg-blue-500 hover:bg-blue-600",
                                                        Starter:
                                                            "bg-green-500 hover:bg-green-600",
                                                        "Free Forever":
                                                            "bg-purple-500 hover:bg-purple-600",
                                                    }[plan.name] ||
                                                    "bg-slate-500 hover:bg-slate-600"
                                            )}
                                            onClick={() => handleSubscribe(plan)}
                                            disabled={isCurrentPlan || !hasPriceData}
                                        >
                                            {isCurrentPlan ? (
                                                <span className="flex items-center">
                                                    <Check className="mr-2 h-4 w-4" />
                                                    Current Plan
                                                </span>
                                            ) : !hasPriceData ? (
                                                "Default plan"
                                            ) : (
                                                "Get Started"
                                            )}
                                        </Button>
                                    </CardFooter>
                                </Card>
                            );
                        })
                        .reverse()}
                </div>
            )}

            <CustomModal open={openGetway} onClose={handleCloseGetway}>
                <Getways
                    organization={organization}
                    plan={paymentPlanDetails}
                    onClose={handleCloseGetway}
                />
            </CustomModal>

            <ToastContainer />
        </div>
    );
};

const Header = ({ onClose, subtitle }) => (
    <div className="flex justify-between items-center mb-8">
        <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight">
                Choose Your Subscription Plan
            </h2>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={onClose}
        >
            <XCircle className="h-6 w-6" />
        </Button>
    </div>
);

const LoadingState = () => (
    <div className="flex flex-col items-center justify-center py-16">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading subscription plans...</p>
    </div>
);

SubscriptionCardContainer.propTypes = {
    ORGANIZATION_ID: PropTypes.string.isRequired,
    onClose: PropTypes.func.isRequired,
    current_package: PropTypes.string,
};

export default SubscriptionCardContainer;
