import axios from "axios";

// ExchangeRate-API key is embedded in the URL
export const getExchangeRate = async (from = "USD", to = "MYR", amount = 1) => {
    try {
        const res = await axios.get(`https://v6.exchangerate-api.com/v6/b3a5e3d727a46aa6d4b20822/latest/${from}`);

        const rate = res.data?.conversion_rates?.[to];

        if (!rate) {
            throw new Error(`No conversion rate available from ${from} to ${to}`);
        }

        return rate * amount;
    } catch (error) {
        console.error("Exchange rate error:", error?.response?.data || error.message);
        return amount;
    }
};
