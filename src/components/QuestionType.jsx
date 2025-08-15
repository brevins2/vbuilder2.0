import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { FormControl, InputLabel, MenuItem, Select, TextField, Button, Box, Typography, Chip, Grid } from '@mui/material';

const QUESTION_TYPES = {
  mcq: {
    label: 'Multiple Choice',
    description: 'Questions with multiple options and one correct answer',
  },
  trueFalse: {
    label: 'True/False',
    description: 'Binary choice questions with True or False as answers',
  },
  essay: {
    label: 'Essay',
    description: 'Long-form questions requiring detailed written responses',
  },
  shortAnswer: {
    label: 'Short Answer',
    description: 'Brief responses, typically one or two sentences',
  },
  matching: {
    label: 'Matching',
    description: 'Pair related items from two different columns',
  },
  fillInBlanks: {
    label: 'Fill in the Blanks',
    description: 'Complete sentences by filling in missing words',
  },
};

const QuestionType = ({ selectedTypes, onTypeChange }) => {
  const [selectedType, setSelectedType] = useState('');
  const [quantity, setQuantity] = useState('');

  const handleAddType = () => {
    if (selectedType && quantity > 0) {
      onTypeChange({
        ...selectedTypes,
        [selectedType]: parseInt(quantity, 10),
      });
      setSelectedType('');
      setQuantity('');
    }
  };

  const handleRemoveType = (typeToRemove) => {
    const newTypes = { ...selectedTypes };
    delete newTypes[typeToRemove];
    onTypeChange(newTypes);
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle1" sx={{ mb: 2 }}>
        Question Types
      </Typography>

      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel>Select Question Type</InputLabel>
            <Select value={selectedType} label="Select Question Type" onChange={(e) => {
              setSelectedType(e.target.value);
              setQuantity('');
            }}>
              {Object.entries(QUESTION_TYPES).map(([key, { label }]) => (
                <MenuItem key={key} value={key} disabled={key in selectedTypes}>
                  {label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {selectedType && (
          <>
            <Grid item xs={6} md={3}>
              <TextField label="Number of Questions" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} fullWidth inputProps={{ min: 1 }} />
            </Grid>
            <Grid item xs={6} md={3}>
              <Button variant="contained" onClick={handleAddType} disabled={!quantity || quantity < 1} fullWidth sx={{ height: '56px' }}>
                Add Questions
              </Button>
            </Grid>
          </>
        )}
      </Grid>

      <Box sx={{ mt: 3 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          {Object.entries(selectedTypes).map(([type, count]) => (
            <Chip key={type} label={`${QUESTION_TYPES[type].label}: ${count}`} onDelete={() => handleRemoveType(type)} color="primary" variant="outlined" />
          ))}
        </Box>

        {Object.entries(selectedTypes).length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Selected Question Types:
            </Typography>
            {Object.entries(selectedTypes).map(([type, count]) => (
              <Box key={type} sx={{ mt: 1 }}>
                <Typography variant="body2">
                  <strong>{QUESTION_TYPES[type].label}</strong> ({count}{' '}
                  questions)
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {QUESTION_TYPES[type].description}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};

QuestionType.propTypes = {
  selectedTypes: PropTypes.object.isRequired,
  onTypeChange: PropTypes.func.isRequired,
};

export default QuestionType;
