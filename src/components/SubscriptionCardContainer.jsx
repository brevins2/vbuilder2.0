import React, { useEffect, useState } from "react";
import { 
  Card, CardContent, Typography, Grid, Button, Box, 
  List, ListItem, ListItemIcon, ListItemText 
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import axios from "axios";
import Cookies from 'js-cookie';
import "./subscription.css";

const SubscriptionCardContainer = () => {
  const [loadingId, setLoadingId] = useState(null);
  const [error, setError] = useState("");
  const [subscriptionPlans, setSubscriptionPlans] = useState([]);
  const api_link = import.meta.env.VITE_REACT_APP_API_LINK_VLEARNED;
  
  const userDetails = Cookies.get('user_details') ? JSON.parse(Cookies.get('user_details')) : null;
  const ORGANIZATION_ID = userDetails?.organizationId;

  const handleSubscribe = async (priceId, planId) => {
    try {
      setError("");
      setLoadingId(planId);

      const response = await axios.post(
        `${api_link}/aislpay/create-checkout-session`,
        {
          priceId,
          success_url: `${api_link}/payments/add/${ORGANIZATION_ID}/${planId}/active/null/vbuilder`,
          cancel_url: "https://vbuilder.vlearned.com",
        }
      );

      if (response.data?.url) {
        window.location.href = response.data.url;
      } else {
        setError("Invalid response from server");
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.error || error.message || "Something went wrong!";
      setError(errorMessage);
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoadingId(null); // Reset loading state
    }
  };

  const currencySymbols = {
    usd: '$',
    MYR: 'RM',
    UGX: 'UGX',
  };

  const getProducts = async () => {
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
      const products = productResponse.data.data;

      const activeProducts = products.filter((product) => product.active);

      const productsWithPrices = await Promise.all(
        activeProducts.map(async (product) => {
          if (product.default_price) {
            try {
              const priceConfig = {
                method: "get",
                url: `https://api.stripe.com/v1/prices/${product.default_price}`,
                headers: {
                  Authorization: "Bearer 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",
                },
              };

              const priceResponse = await axios.request(priceConfig);
              const priceDetails = priceResponse.data;

              return {
                ...product,
                price: {
                  currency: priceDetails.currency,
                  unit_amount: priceDetails.unit_amount / 100,
                  interval: priceDetails.recurring ? priceDetails.recurring.interval : null,
                },
              };
            } catch (priceError) {
              console.error(`Failed to fetch price for ${product.default_price}`, priceError);
              return { ...product, price: null };
            }
          } else {
            return { ...product, price: null };
          }
        })
      );

      setSubscriptionPlans(productsWithPrices);
    } catch (error) {
      console.error("Failed to fetch subscription plans", error);
      setError("Failed to fetch subscription plans.");
    }
  };

  useEffect(() => {
    getProducts();
  }, []);

  return (
    <div className="subscription-container">
      <Typography variant="h4" align="center" gutterBottom>
        Choose Your Subscription Plan
      </Typography>
      
      {error && (
        <div className="text-center text-lg bg-red-200 border border-red-800 text-red-700 py-2 mb-4 rounded">
          {error}
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {subscriptionPlans.map((plan) => (
          <Grid item xs={12} key={plan.id}>
            <Card sx={{ 
              border: plan.metadata.recommended === "true" ? "2px solid #4f46e5" : "1px solid #ccc", 
              borderRadius: 2, 
              boxShadow: plan.metadata.recommended === "true" ? 6 : 2, 
              zIndex: 10 
            }}>
              <CardContent>
                <Typography 
                  variant="h5" 
                  align="center" 
                  gutterBottom 
                  className="flex items-center justify-center"
                >
                  {plan.name}
                  {plan.metadata.recommended === "true" && (
                    <span className="text-sm text-[#f07f1e] font-semibold ml-2">
                      (Recommended)
                    </span>
                  )}
                </Typography>

                <div className="text-[#1976d2] text-center">
                  <span className="text-2xl">
                    {currencySymbols[plan?.price.currency] || plan?.price.currency}{plan?.price.unit_amount}
                  </span>
                  <span className="text-black">/{plan?.price.interval}</span>
                </div>

                <List>
                  {plan.description.split(",").map((feature, i) => (
                    <ListItem key={i} disableGutters>
                      <ListItemIcon>
                        <CheckCircleIcon color="success" />
                      </ListItemIcon>
                      <ListItemText primary={feature} />
                    </ListItem>
                  ))}
                </List>

                <Box textAlign="center" mt={2}>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    onClick={() => handleSubscribe(plan.default_price, plan.id)} 
                    disabled={loadingId === plan.id}
                  >
                    {loadingId === plan.id ? "loading....." : "Subscribe"}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </div>
    </div>
  );
};

export default SubscriptionCardContainer;
