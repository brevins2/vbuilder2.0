import React from 'react';
import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance"; // Assuming VBuilder shares the same axios instance setup
import PropTypes from 'prop-types';
import { toast } from 'react-toastify'; // Import toast
import { 
    Check, 
    XCircle, 
    CheckCircle2, 
    Package, 
    BadgeCheck,
    Loader2,
    AlertTriangle
} from "lucide-react";

// Assuming VBuilder also uses shadcn/ui components. Adjust imports if necessary.
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../ui/card"; 
import { Button } from "../ui/button";
import { Alert, AlertDescription } from "../ui/alert";
import { Badge } from "../ui/badge";
import { Separator } from "../ui/separator";
import { ToastContainer } from "react-toastify"; 
import CustomModal from "../modal/CustomModal"; // Re-add CustomModal import
import VbuilderPaymentOptions from "./VbuilderPaymentOptions"; // Import the new component we will create

const VbuilderSubscriptionContainer = ({ ORGANIZATION_ID, onClose, current_package="" }) => {
    const [error, setError] = useState("");
    const [subscriptionPlans, setSubscriptionPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPlan, setSelectedPlan] = useState(null); // State for the plan passed to the modal
    const [isModalOpen, setIsModalOpen] = useState(false); // State to control modal visibility

    // Reverted: This function now just sets the selected plan and opens the modal
    const handleSubscribe = (plan) => {
        if (!plan?.price?.id) {
            toast.error("Selected plan is missing price details.");
            console.error("Missing price ID for plan:", plan);
            return;
        }
        console.log("Opening payment options for:", plan);
        setSelectedPlan(plan);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedPlan(null);
    }

    const currencySymbols = { usd: "$", MYR: "RM", UGX: "UGX" }; // Keep consistent

    const getProducts = async () => {
        setLoading(true);
        setError("");
        try {
            // Fetch plans specifically for 'vbuilder' product line
            const response = await axiosInstance.get("/subscriptions/plans?productLine=vbuilder");
            const backendPlans = response.data;
            const formattedPlans = backendPlans.map(plan => ({
                ...plan,
                price: plan.price ? {
                    ...plan.price,
                    unit_amount: plan.price.unit_amount / 100 // Convert cents
                } : null
            }));
            console.log("Formatted VBuilder plans from backend:", formattedPlans);
            setSubscriptionPlans(formattedPlans);
        } catch (error) {
            console.error("Failed to fetch VBuilder subscription plans", error.response?.data || error.message);
            setError(error.response?.data?.error || "Failed to fetch VBuilder subscription plans.");
        } finally {
            setLoading(false);
        }
    };

    const getPlanColor = (planName) => {
        const lowerName = planName?.toLowerCase() || "";
        if (lowerName.includes("enterprise")) return "purple";
        if (lowerName.includes("professional")) return "blue";
        if (lowerName.includes("basic")) return "green";
        return "slate"; // Default
    };

    useEffect(() => {
        if (ORGANIZATION_ID) { // Only fetch if ORGANIZATION_ID is available
            getProducts();
        } else {
            setError("Organization ID is missing. Cannot load plans.");
            setLoading(false);
        }
    }, [ORGANIZATION_ID]); // Add ORGANIZATION_ID dependency

    // --- JSX Structure (largely the same as VLLMS, adjust styling if needed) --- 
    return (
        <div className="bg-background/80 backdrop-blur-sm p-4 md:p-8 rounded-xl shadow-lg w-full max-w-6xl mx-auto max-h-[85vh] overflow-y-auto">
            {/* Header */} 
            <div className="flex justify-between items-center mb-8">
                <div className="space-y-1">
                    <h2 className="text-2xl font-semibold tracking-tight">
                        Choose Your VBuilder Plan
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Select the VBuilder plan that fits your needs
                    </p>
                </div>
                <Button variant="ghost" size="icon" className="rounded-full" onClick={onClose}>
                    <XCircle className="h-6 w-6" />
                </Button>
            </div>

            {/* Error Alert */}
            {error && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {/* Loading State */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-16">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                    <p className="text-muted-foreground">Loading VBuilder plans...</p>
                </div>
            // No Plans State
            ) : subscriptionPlans.length === 0 ? (
                <Alert className="mb-6 bg-amber-50 border-amber-200 text-amber-800">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    <AlertDescription>No VBuilder subscription plans available. Please try again later.</AlertDescription>
                </Alert>
            // Display Plans
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                    {subscriptionPlans.map((plan) => {
                        const isCurrentPlan = plan.name === current_package; // Check against VBuilder current package
                        const color = getPlanColor(plan.name);
                        const hasPriceData = plan.price && plan.price.unit_amount > 0; // Check for valid price
                        
                        return (
                            <Card key={plan.id} className={`overflow-hidden transition-all duration-200 hover:shadow-md flex flex-col min-h-[36rem] ${isCurrentPlan ? `border-${color}-400 shadow-${color}-100/50 dark:border-${color}-700` : ''}`}>
                                {isCurrentPlan && (
                                    <div className={`bg-${color}-500 text-white text-xs font-medium py-1.5 text-center`}>
                                        CURRENT PLAN
                                    </div>
                                )}
                                
                                <CardHeader className={`pb-3 px-6 ${isCurrentPlan ? `bg-${color}-50 dark:bg-${color}-900/10` : ''}`}>
                                    {/* Plan Title, Badge, Icon */}
                                     <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <CardTitle className={`text-${color}-600 dark:text-${color}-400 flex items-center text-xl`}>
                                                {plan.name}
                                                {isCurrentPlan && <BadgeCheck className="ml-1.5 h-5 w-5" />} 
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
                                            <Package className={`h-5 w-5 text-${color}-500 dark:text-${color}-400`} />
                                        </div>
                                    </div>
                                </CardHeader>
                                
                                <CardContent className="pt-6 px-6 flex-grow">
                                    {/* Price Display */}
                                    <div className="text-center mb-6">
                                        {hasPriceData ? (
                                            <div className="inline-flex items-baseline">
                                                <span className="text-3xl font-extrabold tracking-tight">
                                                    {currencySymbols[plan.price.currency] || plan.price.currency}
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
                                    
                                    {/* Features List */}
                                    <ul className="space-y-3 py-2">
                                        {plan.description && plan.description.split(',').map((feature, i) => (
                                            <li key={i} className="flex items-start">
                                                <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 mr-2.5 flex-shrink-0" />
                                                <span className="text-sm">{feature.trim()}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                                
                                {/* Subscribe Button */}
                                <CardFooter className="p-6 mt-auto">
                                    <Button 
                                        className={`w-full cursor-pointer ${isCurrentPlan ? 'opacity-50 cursor-not-allowed' : `bg-${color}-500 hover:bg-${color}-600`}`}
                                        onClick={() => handleSubscribe(plan)} 
                                        disabled={isCurrentPlan || !hasPriceData} // Disable only if current or no price
                                    >
                                        {isCurrentPlan ? (
                                            <span className="flex items-center">
                                                <Check className="mr-2 h-4 w-4" />
                                                Current Plan
                                            </span>
                                        ) : !hasPriceData ? (
                                            "Contact Sales"
                                        ) : (
                                            "Get Started"
                                        )}
                                    </Button>
                                </CardFooter>
                            </Card>
                        );
                    }).reverse()} 
                </div>
            )}

            {/* Payment Options Modal */}
            <CustomModal open={isModalOpen} onClose={handleCloseModal}>
                {selectedPlan && (
                    <VbuilderPaymentOptions 
                        plan={selectedPlan} 
                        organizationId={ORGANIZATION_ID} 
                        onClose={handleCloseModal} 
                    />
                )}
            </CustomModal>

            <ToastContainer /> 
        </div>
    );
};

VbuilderSubscriptionContainer.propTypes = {
    ORGANIZATION_ID: PropTypes.string.isRequired,
    onClose: PropTypes.func.isRequired,
    current_package: PropTypes.string // Pass the current VBuilder package name here
};

export default VbuilderSubscriptionContainer; 