import React, { useState } from 'react';
import { Grid, Card, Typography, FormControl, InputLabel, Select, MenuItem, CircularProgress, Button, Snackbar, TextField, Switch, Chip, Alert } from '@mui/material';
import CustomAutocomplete from './CustomAutocomplete';
import { BsInfoSquareFill } from 'react-icons/bs';
import PropTypes from 'prop-types'
import { useAuth } from '../utils/AuthContext';
import axiosInstance from '../utils/axiosInstance';

const UserCreator = ({ closeModal }) => {
  const { user } = useAuth()

  // State variables
  const [userType, setUserType] = useState('Trainee')
  const [isExternalEmployee, setIsExternalEmployee] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone_number, setPhoneNumber] = useState('')
  const [gender, setGender] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [designationTitles, setDesignationTitles] = useState([]);
  const [gradeLevels, setGradeLevels] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [open, setOpen] = useState(false);
  const [newDesignation, setNewDesignation] = useState('');
  const [newGradeLevel, setNewGradeLevel] = useState('');
  const [newDepartment, setNewDepartment] = useState('');

  const handleClose = () => {
    setOpen(false);
  };

  const handleCreation = () => {
    setLoading(true);
    const userData = {
      organization_id: user?.organizationId,
      email,
      name,
      firstName: name.split(' ')[0],
      lastName: name.split(' ')[1],
      gender,
      address,
      postalCode,
      designationTitles,
      gradeLevels,
      departments,
      phone: phone_number,
      internalInstructor: isExternalEmployee,
    };

    const endpoint =
      userType === 'Trainee'
        ? `students/add-student`
        : userType === 'Instructor'
          ? `instructors/add-instructor`
          : `organizations/add-admin`;

    axiosInstance.post(endpoint, userData).then(() => {
      setLoading(false);
      setOpen(true);
      setErrorMessage(
        userType === 'Trainee'
          ? 'Trainee created successfully!'
          : userType === 'Instructor'
            ? 'Instructor created successfully!'
            : 'Admin created successfully!',
      );
      setTimeout(() => {
        closeModal();
      }, 1000);
    }).catch((error) => {
      setLoading(false);
      setOpen(true);
      setErrorMessage(`Error creating ${userType}.`);
      console.error(error.response.data);
    });
  };

  const handleAddDesignation = (event) => {
    if (event.key === 'Enter' && newDesignation.trim()) {
      setDesignationTitles([...designationTitles, newDesignation.trim()]);
      setNewDesignation('');
    }
  };

  const handleAddGradeLevel = (event) => {
    if (event.key === 'Enter' && newGradeLevel.trim()) {
      setGradeLevels([...gradeLevels, newGradeLevel.trim()]);
      setNewGradeLevel('');
    }
  };

  const handleAddDepartment = (event) => {
    if (event.key === 'Enter' && newDepartment.trim()) {
      setDepartments([...departments, newDepartment.trim()]);
      setNewDepartment('');
    }
  };

  const handleDeleteDesignation = (designationToDelete) => {
    setDesignationTitles(
      designationTitles.filter((title) => title !== designationToDelete),
    );
  };

  const handleDeleteGradeLevel = (levelToDelete) => {
    setGradeLevels(gradeLevels.filter((level) => level !== levelToDelete));
  };

  const handleDeleteDepartment = (departmentToDelete) => {
    setDepartments(departments.filter((dept) => dept !== departmentToDelete));
  };

  return (
    <div className="p-4">
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Card className="flex p-2 border-l-4 border-orange-500">
            <BsInfoSquareFill className="mr-2" fontSize="15px" color="#ff5e00" />
            <Typography variant="body2" color="textSecondary">
              Required fields are marked with *
            </Typography>
          </Card>
        </Grid>

        <Snackbar open={open} autoHideDuration={3000} onClose={handleClose}>
          <Alert onClose={handleClose} severity={errorMessage.startsWith('Error') ? 'error' : 'success'}>
            {errorMessage}
          </Alert>
        </Snackbar>

        {/* User Type Selection */}
        <Grid item xs={12}>
          <InputLabel>User Type *</InputLabel>
          <FormControl variant="outlined" fullWidth>
            <select value={userType} onChange={(e) => setUserType(e.target.value)} label="User Type" className='border w-full p-3 rounded mt-2'>
              <option value="Trainee">Trainee</option>
              <option value="Admin">Admin</option>
              <option value="Instructor">Instructor</option>
            </select>
          </FormControl>
        </Grid>

        {/* Common Fields */}
        <Grid item xs={12}>
          <TextField fullWidth variant="outlined" label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        </Grid>

        <Grid item xs={12}>
          <TextField fullWidth variant="outlined" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Grid>

        <Grid item xs={12}>
          <InputLabel>Gender *</InputLabel>
          <FormControl variant="outlined" fullWidth>
            <select value={gender} onChange={(e) => setGender(e.target.value)} label="Gender" required className='border w-full p-3 rounded mt-2'>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </FormControl>
        </Grid>

        <Grid item xs={12}>
          <CustomAutocomplete setAddress={setAddress} address={address} />
          <TextField fullWidth variant="outlined" label="Postal Code" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} style={{ marginTop: 20 }} />
        </Grid>

        {userType !== 'Trainee' && (
          <Grid item xs={12}>
            <TextField fullWidth variant="outlined" label="Phone number" value={phone_number} onChange={(e) => setPhoneNumber(e.target.value)} style={{ marginTop: 10 }} />
          </Grid>
        )}

        {/* Conditional Fields for Trainee */}
        {userType === 'Trainee' && (
          <>
            <Grid item xs={12}>
              <Typography variant="body1" className="mb-2">
                Grade Levels
              </Typography>
              <TextField value={newGradeLevel} onChange={(e) => setNewGradeLevel(e.target.value)} onKeyDown={handleAddGradeLevel} placeholder="Type a new grade level and press enter to add it." variant="outlined" className="w-full mt-2" />
              <div className="mt-2">
                {gradeLevels.map((level) => (
                  <Chip key={level} label={level} onDelete={() => handleDeleteGradeLevel(level)} className="mb-2 mr-2" />
                ))}
              </div>
            </Grid>
          </>
        )}

        {/* Conditional Fields for Instructor */}
        {userType === 'Instructor' && (
          <>
            <Grid item xs={12}>
              <Typography variant="body1" className="mb-2">
                Designation Titles
              </Typography>
              <TextField value={newDesignation} onChange={(e) => setNewDesignation(e.target.value)} onKeyDown={handleAddDesignation} placeholder="Type a new designation title and press enter to add it." variant="outlined" className="w-full mt-2" />
              <div className="mt-2">
                {designationTitles.map((title) => (
                  <Chip key={title} label={title} onDelete={() => handleDeleteDesignation(title)} className="mb-2 mr-2" />
                ))}
              </div>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body1" className="mb-2">
                Departments
              </Typography>
              <TextField value={newDepartment} onChange={(e) => setNewDepartment(e.target.value)} onKeyDown={handleAddDepartment} placeholder="Type a new department and press enter to add it." variant="outlined" className="w-full mt-2" />
              <div className="mt-2">
                {departments.map((dept) => (
                  <Chip key={dept} label={dept} onDelete={() => handleDeleteDepartment(dept)} className="mb-2 mr-2" />
                ))}
              </div>
            </Grid>
          </>
        )}

        {/* Conditional Fields for Admin */}
        {userType === 'Admin' && (
          <Grid item xs={12}>
            <Typography variant="body1" className="mb-2">
              Departments
            </Typography>
            <TextField value={newDepartment} onChange={(e) => setNewDepartment(e.target.value)} onKeyDown={handleAddDepartment} placeholder="Type a new department and press enter to add it." variant="outlined" className="w-full mt-2" />
            <div className="mt-2">
              {departments.map((dept) => (
                <Chip key={dept} label={dept} onDelete={() => handleDeleteDepartment(dept)} className="mb-2 mr-2" />
              ))}
            </div>
          </Grid>
        )}

        {/* External Employee Toggle */}
        {userType === 'Instructor' && (
          <Grid item xs={12}>
            <Typography variant="body1" className="mb-2">
              Apply external employee status
            </Typography>
            <Switch checked={isExternalEmployee} onChange={() => setIsExternalEmployee(!isExternalEmployee)} />
          </Grid>
        )}

        {/* Submit Button */}
        <Grid item xs={12} style={{ textAlign: 'center' }}>
          {loading ? (
            <Button variant="contained" color="primary" disabled style={{ width: '100%' }}>
              <CircularProgress size={24} />
            </Button>
          ) : (
            <Button variant="contained" color="primary" style={{ width: '100%', backgroundColor: 'orange' }} onClick={handleCreation}>
              Add {userType}
            </Button>
          )}
        </Grid>
      </Grid>
    </div>
  );
};

UserCreator.propTypes = {
  closeModal: PropTypes.func.isRequired,
};

export default UserCreator;
