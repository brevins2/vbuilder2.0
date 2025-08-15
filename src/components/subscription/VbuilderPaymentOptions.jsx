import React, { useState } from 'react';
import PropTypes from 'prop-types';
import axiosInstance from '../../utils/axiosInstance';
import { toast } from 'react-toastify';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Loader2, XCircle } from 'lucide-react';
import { Separator } from '../ui/separator';
import { Badge } from '../ui/badge';
import { useAuth } from '../../utils/AuthContext'; // Import useAuth
import flutterwavelogo from "../../assets/flutterwavelogo.png"; // Import flutterwave logo

// Simple component for Stripe icon (replace with actual SVG or image if available)
const StripeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.5 15.5h-2v-11h2v11zm4 0h-2v-11h2v11zm4-1.5c0 .83-.67 1.5-1.5 1.5h-1c-.83 0-1.5-.67-1.5-1.5v-8c0-.83.67-1.5 1.5-1.5h1c.83 0 1.5.67 1.5 1.5v8z"/>
    </svg>
);

const VbuilderPaymentOptions = ({ plan, organizationId, onClose }) => {
    const [loadingStripe, setLoadingStripe] = useState(false);
    const [loadingFlutterwave, setLoadingFlutterwave] = useState(false);
    const [error, setError] = useState("");
    const { user } = useAuth(); // Get user details from AuthContext

    // Match VLLMS configuration
    const FLUTTERWAVE_PUBLIC_KEY = "FLWPUBK_TEST-fb4554fbc84f91196f0446683dcd8288-X";
    const API_LINK = import.meta.env.VITE_REACT_APP_API_LINK_VLEARNED || "https://server.vlearned.com";

    const currencySymbols = { usd: "$", MYR: "RM", UGX: "UGX" };

    // Generate a transaction reference helper function
    const generateTransactionRef = () => `vbuilder-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const handleStripePayment = async () => {
        setLoadingStripe(true);
        setError("");
        try {
            console.log(`Creating Stripe checkout session for Org: ${organizationId}, Plan: ${plan.name}, Price ID: ${plan.price.id}, ProductLine: vbuilder`);
            
            // Update endpoint and payload to match VLLMS pattern
            const response = await axiosInstance.post("aislpay/create-checkout-session", {
                planId: plan.id,
                priceId: plan.price.id,
                total_amount: plan.price.unit_amount,
                currency: plan.price.currency,
                duration: 1, // Default duration
                success_url: `${API_LINK}/payments/add/${organizationId}/${plan.id}/active/${user?.id || user?.user}/down`,
                cancel_url: window.location.href,
                productLine: 'vbuilder' // Keep this if backend expects it
            });

            if (response.data?.url) {
                window.location.href = response.data.url;
            } else {
                throw new Error("Invalid response from server, missing checkout URL.");
            }
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || "Failed to initiate Stripe payment.";
            console.error("Stripe Checkout Error:", errorMessage);
            setError(errorMessage);
            toast.error(errorMessage);
            setLoadingStripe(false); // Ensure loading stops on error
        }
        // No finally block needed for loading state here, as redirect happens on success
    };

    const handleFlutterwavePayment = async () => {
        setLoadingFlutterwave(true);
        setError("");
        const FlutterwaveCheckout = window.FlutterwaveCheckout;

        if (!FlutterwaveCheckout) {
             toast.error("Flutterwave SDK not loaded.");
             console.error("FlutterwaveCheckout function not found on window object.")
             setLoadingFlutterwave(false);
             return;
        }
        
        if (!user) {
             toast.error("User details not found. Cannot proceed with payment.");
             console.error("User object is null or undefined.")
             setLoadingFlutterwave(false);
             return;
        }

        const txRef = generateTransactionRef();
        const paymentAmount = plan.price.unit_amount; // Amount in main currency unit
        const paymentCurrency = plan.price.currency;

        try {
            FlutterwaveCheckout({
                public_key: FLUTTERWAVE_PUBLIC_KEY,
                tx_ref: txRef,
                amount: paymentAmount,
                currency: paymentCurrency,
                payment_options: "card, mobilemoney, ussd",
                redirect_url: `${API_LINK}/payments/flutterwave/verify`, 
                customer: {
                    email: user?.email || "noemail@example.com",
                    phone_number: user?.phone || "0000000000",
                    name: user?.name || "Customer",
                },
                customizations: {
                    title: "Plan Subscription",
                    description: `Payment for ${plan?.name}`,
                    logo: flutterwavelogo,
                },
                meta: {
                    plan_id: plan.id,
                    user_id: user?.id || user?.user,
                    organization_id: organizationId,
                    productLine: 'vbuilder'
                },
                callback: function (data) {
                    console.log("Flutterwave payment successful callback:", data);
                },
                onclose: function() {
                    console.log("Flutterwave modal closed by user.");
                    if (!loadingStripe) {
                         setLoadingFlutterwave(false);
                    }
                }
            });
        } catch (error) {
             console.error("Error initiating Flutterwave Checkout:", error);
             toast.error("Could not initiate Flutterwave payment.");
             setError("Could not initiate Flutterwave payment.");
             setLoadingFlutterwave(false);
        }
    };

    if (!plan) return null; // Don't render if no plan is selected

    return (
        <Card className="w-full max-w-lg mx-auto shadow-xl border-0">
            <CardHeader className="relative pb-4">
                <CardTitle className="text-xl font-semibold text-center">Complete Your Subscription</CardTitle>
                <CardDescription className="text-center text-muted-foreground">
                    Choose your preferred payment method for the {plan.name} plan.
                </CardDescription>
                <Button variant="ghost" size="icon" className="absolute top-2 right-2 rounded-full" onClick={onClose}>
                    <XCircle className="h-5 w-5" />
                </Button>
            </CardHeader>
            <CardContent className="pt-4">
                {/* Display Selected Plan Info */}
                <div className="bg-muted/50 p-4 rounded-lg mb-6 border">
                    <div className="flex justify-between items-center mb-2">
                         <span className="text-lg font-medium">{plan.name}</span>
                         {plan.price?.interval && <Badge variant="secondary">{plan.price.interval}</Badge>}
                    </div>
                    <div className="text-2xl font-bold">
                        {currencySymbols[plan.price.currency] || plan.price.currency}
                        {plan.price.unit_amount}
                        <span className="text-sm font-normal text-muted-foreground"> / {plan.price.interval}</span>
                    </div>
                </div>

                 <Separator className="my-6" />

                {/* Payment Buttons */}
                <div className="space-y-4">
                    <Button 
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-6 text-base font-medium justify-center"
                        onClick={handleStripePayment}
                        disabled={loadingStripe || loadingFlutterwave}
                    >
                        {loadingStripe ? (
                            <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        ) : (
                             <StripeIcon /> 
                        )}
                        Pay with Stripe
                    </Button>

                    <Button 
                        className="w-full bg-orange-500 hover:bg-orange-600 text-white py-6 text-base font-medium justify-center"
                        onClick={handleFlutterwavePayment}
                        disabled={loadingStripe || loadingFlutterwave}
                    >
                         {
                         loadingFlutterwave ? (
                            <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        ) : (
                             <img src={flutterwavelogo} alt="Flutterwave" className="h-5 w-auto mr-2" />
                        )}
                        Pay with Flutterwave
                    </Button>
                </div>

                {/* Error Display */}
                {error && (
                    <p className="mt-4 text-center text-sm text-red-600">{error}</p>
                )}
            </CardContent>
            {/* Optional Footer */}
        </Card>
    );
};

VbuilderPaymentOptions.propTypes = {
    plan: PropTypes.object.isRequired,
    organizationId: PropTypes.string.isRequired,
    onClose: PropTypes.func.isRequired,
};

export default VbuilderPaymentOptions; 