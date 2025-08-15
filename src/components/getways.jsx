import axiosInstance from '@/utils/axiosInstance';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Banknote } from 'lucide-react';
import CloseButton from '@/components/Buttons/closeButton';
import CurrencyCodes from '@/utils/countrycodes';
import { getExchangeRate } from '@/utils/currencyUtils';
import flutterwavelogo from "../assets/flutterwavelogo.png";
import stripe from "../assets/stripe.png";
import { useAuth } from '@/utils/AuthContext';

const FLUTTERWAVE_PUBLIC_KEY = "FLWPUBK-2a682a4c034cb7e1be7b8c0b0e2bb326-X";

const generateTransactionRef = () => `vlearned-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

const Getways = ({ organization, plan, onClose, country = "Malaysia" }) => {
    const [loading, setLoading] = useState(false);
    const [convertedPrice, setConvertedPrice] = useState(0);
    const [totalPrice, setTotalPrice] = useState(0);
    const [selectedDuration, setSelectedDuration] = useState(1);
    const [currencyCode, setCurrencyCode] = useState("MYR");

    const { user } = useAuth();
    const navigate = useNavigate();
    const api_link = import.meta.env.VITE_REACT_APP_API_LINK_VLEARNED;

    const durationOptions = [
        { label: "1 Month", months: 1 },
        { label: "3 Months", months: 3 },
        { label: "6 Months", months: 6 },
        { label: "1 Year", months: 12 },
        { label: "2 Years", months: 24 },
    ];

    useEffect(() => {
        const fetchCountry = async () => {
            try {
                const res = await fetch('https://ipapi.co/json/');
                const data = await res.json();
                setCurrencyCode(CurrencyCodes[data.country_name] || "USD");
            } catch (err) {
                console.error("GeoIP lookup failed:", err);
            }
        };
        fetchCountry();
    }, []);

    useEffect(() => {
        const convert = async () => {
            try {
                const targetCurrency = CurrencyCodes[country] || "USD";
                setCurrencyCode(targetCurrency);
                const baseAmount = plan?.price?.unit_amount || 0;
                const currency = plan?.price?.currency || "USD";
                const converted = await getExchangeRate(currency, targetCurrency, baseAmount);
                const rounded = Math.round(converted);
                setConvertedPrice(rounded);
                setTotalPrice(rounded * selectedDuration);
            } catch (e) {
                toast.error("Currency conversion failed.");
            }
        };
        convert();
    }, [country, plan]);

    useEffect(() => {
        if (convertedPrice) {
            setTotalPrice(convertedPrice * selectedDuration);
        }
    }, [selectedDuration, convertedPrice]);

    const handleDurationChange = (e) => setSelectedDuration(Number(e.target.value));

    const handleInvoice = async () => {
        try {
            setLoading(true);
            await axiosInstance.post(`payments/request_invoice`, {
                organization_id: user?.organizationId,
                package_id: plan?.id,
                total_amount: totalPrice,
                currency: currencyCode,
                duration: selectedDuration,
                period: selectedDuration,
                product_line: 'vllms',
                plan_name: plan.name,
                plan_id: plan?.id,
                stripe_price_id: plan.price.id,
                convertedPrice: convertedPrice,
            });
            toast.success("Invoice requested successfully!");
            setTimeout(() => navigate("/account/payments/payment_history"), 3000);
        } catch (error) {
            console.log("Invoice request error:", {
                planId: plan?.id,
                priceId: plan?.default_price,
                total_amount: totalPrice,
                currency: currencyCode,
                duration: selectedDuration,
                success_url: `${api_link}/payments/add/${user?.organizationId}/${plan?.id}/active/${user.user}/down`,
                cancel_url: window.location.href,
                error: error.response?.data || "Unknown error"
            });
            toast.error(error.response?.data?.error || "Invoice request failed.");
        } finally {
            setLoading(false);
        }
    };

    const handleStripSubscription = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.post(`aislpay/create-checkout-session`, {
                planId: plan?.id,
                priceId: plan?.default_price,
                total_amount: totalPrice,
                currency: currencyCode,
                duration: selectedDuration,
                success_url: `${api_link}/payments/add/${user?.organizationId}/${plan?.id}/active/${user.user}/down`,
                cancel_url: window.location.href,
            });

            if (response.data?.url) {
                window.location.href = response.data.url;
            } else {
                toast.error("Invalid Stripe response.");
            }
        } catch (error) {
            toast.error(error.response?.data?.error || "Stripe payment failed.");
        } finally {
            setLoading(false);
        }
    };

    const handleFlutterwave = () => {
        const txRef = generateTransactionRef();
        const FlutterwaveCheckout = window.FlutterwaveCheckout;

        if (!FlutterwaveCheckout) {
            toast.error("Flutterwave SDK not loaded.");
            return;
        }

        FlutterwaveCheckout({
            public_key: FLUTTERWAVE_PUBLIC_KEY,
            tx_ref: txRef,
            amount: totalPrice,
            currency: currencyCode,
            payment_options: "card, mobilemoney, ussd",
            redirect_url: `${api_link}/payments/flutterwave/verify`,
            customer: {
                email: organization?.email || "noemail@example.com",
                phone_number: organization?.phone_number || "0000000000",
                name: organization?.title || "Customer",
            },
            customizations: {
                title: "Plan Subscription",
                description: `Payment for ${plan?.name}`,
                logo: flutterwavelogo,
            },
            meta: {
                plan_id: plan?.id,
                user_id: user?.user,
                organization_id: user?.organizationId,
            },
        });
    };

    return (
        <div className="bg-background/80 backdrop-blur-sm p-4 md:p-8 rounded-xl shadow-lg w-full max-w-5xl mx-auto max-h-[100vh] overflow-y-auto">
            <div className='flex justify-between items-center mb-6'>
                <h2 className="text-2xl font-bold text-gray-800 mx-auto text-center">Choose Payment Method</h2>
                <CloseButton close={onClose} />
            </div>

            <div className="bg-white rounded-lg shadow px-6 py-4 mb-6 border">
                <h3 className="text-xl font-semibold text-gray-800">{plan?.name}</h3>
                <p className="text-gray-600 text-sm mt-1">{plan?.description}</p>
                <p className="text-indigo-600 font-bold mt-2">
                    {convertedPrice ? `${currencyCode} ${convertedPrice?.toLocaleString('en-US')} / ${plan?.price?.interval}` : 'Loading...'}
                </p>
            </div>

            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Duration</label>
                <select
                    value={selectedDuration}
                    onChange={handleDurationChange}
                    className="w-full md:w-1/2 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                    {durationOptions.map(({ label, months }) => (
                        <option key={months} value={months}>{label}</option>
                    ))}
                </select>
            </div>

            <div className="text-lg font-semibold text-indigo-700 mb-6">
                Total Price: {totalPrice ? `${currencyCode} ${totalPrice?.toLocaleString('en-US')}` : 'Calculating...'}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <button
                    onClick={handleInvoice}
                    className="flex items-center justify-between gap-3 px-6 py-4 bg-blue-200 hover:bg-blue-300 text-blue-800 font-semibold rounded-lg transition duration-200"
                    disabled={loading}
                >
                    <div className="flex items-center gap-2 text-sm">
                        <Banknote className="w-6 h-6" />
                        Bank Transfer / Invoice
                    </div>
                    <span className="text-sm font-light">Manual</span>
                </button>

                <button
                    onClick={handleFlutterwave}
                    className="flex items-center border rounded-lg p-4 shadow hover:bg-orange-500 bg-orange-400 text-white"
                    disabled={loading}
                >
                    <img src={flutterwavelogo} alt="Flutterwave" className="w-6 h-6 mr-2" />
                    Pay with Flutterwave
                </button>

                <button
                    onClick={handleStripSubscription}
                    className="flex items-center justify-between px-6 py-4 bg-purple-200 hover:bg-purple-300 text-purple-800 font-semibold rounded-lg transition duration-200"
                    disabled={loading}
                >
                    <div className="flex items-center gap-3">
                        <img src={stripe} alt="stripe" className='w-24 h-8' />
                    </div>
                    <span className="text-sm font-light">Secure</span>
                </button>
            </div>
        </div>
    );
};

export default Getways;
