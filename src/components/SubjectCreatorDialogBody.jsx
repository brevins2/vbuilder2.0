import React, {  useState } from 'react';
import {
  Card,
  Grid,
  Snackbar,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  CircularProgress,
  Switch,
  Chip,
  TextField,
} from '@mui/material';
import { FaInfo } from 'react-icons/fa';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import axios from 'axios';
import Cookies from 'js-cookie';
import PropTypes from 'prop-types';

const SubjectCreatorDialogBody = ({ closeModal }) => {
  const api_link = import.meta.env.VITE_REACT_APP_API_LINK_VLEARNED;
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [loading, setLoading] = useState(false);
  const [trainingCategories, setTrainingCategories] = useState([]);
  const [teachingMethod, setTeachingMethod] = useState('')
  const [newCategory, setNewCategory] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState(false);
  const [mandatory, setMandatory] = useState(false);
  const [courseName, setCourseName] = useState('');
  // const user_details = JSON.parse(localStorage.getItem('user_details'));
  const user_details = JSON.parse(Cookies.get('user_details'));

  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpenSnackbar(false);
  };

  const handleAddCategory = (event) => {
    if (event.key === 'Enter' && newCategory.trim()) {
      setTrainingCategories([...trainingCategories, newCategory.trim()]);
      setNewCategory('');
    }
  };

  const handleDeleteCategory = (categoryToDelete) => {
    setTrainingCategories(trainingCategories.filter((category) => category !== categoryToDelete));
    setSnackbarMessage('Category removed!');
    setOpenSnackbar(true);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await axios.post(`${api_link}/subjects/add-subject`, {
        organizationId: user_details?.organizationId,
        name: courseName,
        description,
        trainingCategory: trainingCategories.join(','),
        courseVisibility: visibility,
        mandatoryStatus: mandatory,
        teachingMethod,
        credits: 0,
        duration: '',
        rating: 0,
      });
      
      setSnackbarMessage('Subject created successfully!');
      setOpenSnackbar(true);
      setTimeout(() => {
        closeModal();
      }, 1000)
    } catch (error) {
      console.error('Error registering subject:', error);
      setSnackbarMessage('Error creating subject.');
      setOpenSnackbar(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Card style={{ display: "flex", borderLeft: "3px solid #ff5e00", padding: "10px" }}>
          <FaInfo style={{ marginRight: "10px" }} fontSize="15px" color="#ff5e00" />
          <p style={{ fontSize: "12px", color: "grey" }}>
            Required fields are marked with *
          </p>
        </Card>
      </Grid>

      <Snackbar open={openSnackbar} autoHideDuration={3000} onClose={handleSnackbarClose}>
        <Alert onClose={handleSnackbarClose} severity={snackbarMessage.startsWith('Error:') ? 'error' : 'success'}>
          {snackbarMessage}
        </Alert>
      </Snackbar>

      <Grid item xs={12}>
        <TextField type="text" variant="outlined" required label="Course name" className='w-full' value={courseName} onChange={(e) => setCourseName(e.target.value)} />
      </Grid>

      <Grid item xs={12}>
        <label>Course description</label>
        <ReactQuill value={description} onChange={setDescription} className="w-full" modules={{ toolbar: [ [{ 'header': [1, 2, 3, 4, 5, false] }], ['bold', 'italic', 'underline'], ['link', 'image'], ['clean']]}} />
      </Grid>

      <Grid item xs={12}>
        <label>Choose the training method</label>
        <FormControl fullWidth variant="outlined">
          <InputLabel id="teaching-method-label">Teaching Method</InputLabel>
          <Select labelId="teaching-method-label" label="Teaching Method" onChange={(e) => setTeachingMethod(e.target.value)}>
            <MenuItem value="Online">Online</MenuItem>
            <MenuItem value="In-person">In-Person</MenuItem>
            <MenuItem value="Hybrid">Hybrid</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12}>
        <label>Training category</label><br />
        <label>
          <strong>Step 1:</strong> Add or remove categories to reuse for other courses. To add a new category, type it and press enter.
        </label>
        <TextField value={newCategory} onChange={(e) => setNewCategory(e.target.value)} onKeyDown={handleAddCategory} placeholder="Type a new training category and press enter to add it." variant="outlined" className='w-full mt-2' />
        <div className='mt-2'>
          {trainingCategories.map((category) => (
            <Chip key={category} label={category} onDelete={() => handleDeleteCategory(category)} className='mr-2 mb-2' />
          ))}
        </div>
      </Grid>

      <Grid item xs={12}>
        <label>Course visibility *</label><br />
        <label>
          By default, the course you create is not visible to your enrolled trainees. You can turn on visibility once you are ready to do so.
        </label><br />
        <Switch checked={visibility} onChange={() => setVisibility(!visibility)} />
      </Grid>

      <Grid item xs={12}>
        <label>Mandatory status *</label><br />
        <label>
          Turn &quot;on&quot;for mandatory courses and &quot;off&quot; for optional ones.
        </label><br />
        <Switch checked={mandatory} onChange={() => setMandatory(!mandatory)} />
      </Grid>

      <Grid item xs={12} style={{ textAlign: 'center' }}>
        {loading ? (
          <Button variant="contained" color="primary" disabled style={{ width: '100%' }}>
            <CircularProgress size={24} />
          </Button>
        ) : (
          <Button variant="contained" color="primary" style={{ width: '100%' }} onClick={handleSubmit}>
            Submit
          </Button>
        )}
      </Grid>
    </Grid>
  );
};

SubjectCreatorDialogBody.propTypes = {
  closeModal: PropTypes.func.isRequired, // Ensure role is a required string
};

export default SubjectCreatorDialogBody;
