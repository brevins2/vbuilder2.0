import { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';

const SubscriptionContext = createContext();

export const SubscriptionProvider = ({ children }) => {
    const [status, setStatus] = useState(null);
    const [packageDetails, setPackageDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [product, setProduct] = useState(null);
    
    const api_link = import.meta.env.VITE_REACT_APP_API_LINK_VLEARNED;
    const sessionToken = Cookies.get('session_token');
    const userDetails = Cookies.get('user_details') ? JSON.parse(Cookies.get('user_details')) : null;
    const organizationId = userDetails?.organizationId;

    useEffect(() => {
        const checkSubscription = async () => {
            if (!sessionToken || !organizationId) {
                setLoading(false);
                // navigate('/', { replace: true });
                return;
            }

            try {
                const response = await axios.get(`${api_link}/payments/organization/${organizationId}`, {
                    headers: { Authorization: `Bearer ${sessionToken}` },
                });

                setStatus(response.data.data.status);
                setPackageDetails(response.data.data.packageId);
            } catch (error) {
                console.error('Error fetching subscription status:', error.response?.data);
                setStatus('inactive');
            } finally {
                setLoading(false);
            }
        };

        checkSubscription();
    }, [api_link, sessionToken, organizationId]);

    useEffect(() => {
        const getProducts = async () => {
            if (!packageDetails) return;

            try {
                const config = {
                    method: "get",
                    maxBodyLength: Infinity,
                    url: "https://api.stripe.com/v1/products",
                    headers: {
                        Authorization: "Bearer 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",
                    },
                };

                const productResponse = await axios.request(config);
                const matchedProduct = productResponse.data.data.find(prod => prod.id === packageDetails);
                
                setProduct(matchedProduct || null); 
            } catch (err) {
                setProduct({})
                console.error("Error fetching products:", err.response);
            }
        };

        getProducts();
    }, [packageDetails]);

    return (
        <SubscriptionContext.Provider value={{ status, product, loading }}>
            {children}
        </SubscriptionContext.Provider>
    );
};

export const useSubscription = () => useContext(SubscriptionContext);
