import React, { useState, useEffect } from 'react';
import { TextField, List, ListItem, Paper } from '@mui/material';

const CustomAutocomplete = ({ setAddress, address }) => {
  const [inputValue, setInputValue] = useState(address);
  const [suggestions, setSuggestions] = useState([]);
  const [userLocation, setUserLocation] = useState(null);

  // Fetch nearby locations based on user input
  const fetchLocations = async (query) => {
    if (!query) return; // Prevent fetching if query is empty
    const api_key = '887b7219d52a47baadf3fec9f4ba003e';

    const response = await fetch(
      `https://api.geoapify.com/v1/geocode/autocomplete?text=${query}&apiKey=${api_key}`,
    );
    const data = await response.json();

    // Assuming data.features contains the location suggestions
    setSuggestions(data.features || []);
  };

  // Get user's location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude });
      });
    }
  }, []);

  // Handle input change
  const handleChange = (e) => {
    setInputValue(e.target.value);
    fetchLocations(e.target.value);
  };

  // Handle suggestion selection
  const handleSelect = (location) => {
    setInputValue(location.properties.formatted); // Use formatted property or adjust based on your API response
    setAddress(location.properties.formatted); // Update address in parent component
    setSuggestions([]);
  };

  return (
    <div style={{ position: 'relative' }}>
      <TextField
        fullWidth
        variant="outlined"
        value={inputValue}
        onChange={handleChange}
        placeholder="Search for a location..."
      />
      {suggestions.length > 0 && (
        <Paper style={{ position: 'absolute', zIndex: 10, width: '100%' }}>
          <List>
            {suggestions.map((location, index) => (
              <ListItem
                button
                key={index}
                onClick={() => handleSelect(location)}
              >
                {location.properties.formatted}
              </ListItem>
            ))}
          </List>
        </Paper>
      )}
    </div>
  );
};

export default CustomAutocomplete;
