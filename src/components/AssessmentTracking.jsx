import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TablePagination, TextField, Button } from '@mui/material';
import { FaPlus } from 'react-icons/fa';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import axiosInstance from '../utils/axiosInstance';
import CustomModal from './modal/CustomModal';
import SelectOrganizationOnly from './organizationSelection';

const AssessmentTracking = ({ role, USER_ID }) => {
  const [employees, setEmployees] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const { ORGANIZATION_ID } = useParams();
  const { user } = useAuth();
  const [openSelect, setOpenSelection] = useState(false);
  // const [openModal, setOpenModal] = useState(false);

  const fetchAssessmentTracking = async () => {
    try {
      const organizationId = ORGANIZATION_ID || user.organizationId;
      const { data } = await axiosInstance.get(`organizations/organization/${organizationId}/students-assessments`);
      const newEmployees = data.data.map(student => ({
        id: student.studentId,
        name: student.studentName,
        ...student.assessments.reduce((acc, assessment) => {
          acc[assessment.assessmentName] = assessment.score !== 'Not attempted' ? <span className='font-bold'>{assessment.score}</span> : <span className='text-red-400'>N/A</span>;
          return acc;
        }, {}),
      }));

      const newAssessments = Array.from(
        new Map(data.data.flatMap(student =>
          student.assessments.map(assessment => [assessment.assessmentId, assessment.assessmentName])
        )).values()
      );

      setEmployees(newEmployees);
      setFilteredEmployees(newEmployees);
      setAssessments(newAssessments);
    } catch (err) {
      console.error(err.response);
    }
  };

  useEffect(() => {
    fetchAssessmentTracking();
  }, [ORGANIZATION_ID, user]);

  useEffect(() => {
    setFilteredEmployees(
      employees.filter(emp =>
        emp.name.toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [search, employees]);

  const handleClose = () => {
    setOpenSelection(false);
    fetchAssessmentTracking();
  }
//  style={{ width: '100%', padding: '20px', background: 'white', borderRadius: '8px', overflow: 'hidden' }}
  return (
    <div className='w-full p-5'>
      {(role === 'Administrator' || role === 'user') && <div className='flex justify-end gap-2'>
        <Button variant='outlined' color='success' onClick={() => setOpenSelection(true)}>Select another organization</Button>
      </div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Assessment Tracking</h2>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'space-between' }}>
          <TextField label="Search by Name" variant="outlined" size="small" value={search} onChange={(e) => setSearch(e.target.value)} className='w-[60%]' />
          {role === 'Administrator' && (
            <Link to={`/account/questiontype/${USER_ID}`}>
              <Button variant="contained" color="primary" startIcon={<FaPlus />}>Add Questions</Button>
            </Link>
          )}
        </div>
      </div>

      <TableContainer component={Paper} style={{ overflowX: 'auto', maxWidth: '100%' }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell style={{ minWidth: 50, position: 'sticky', left: 0, background: 'white', zIndex: 2, fontWeight: 'bold' }}>#</TableCell>
              <TableCell style={{ minWidth: 150, position: 'sticky', left: 50, background: 'white', zIndex: 2, fontWeight: 'bold' }}>Name</TableCell>
              {assessments.map((assessment, index) => (
                <TableCell key={index} style={{ minWidth: 200, fontWeight: 'bold' }}>{assessment}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredEmployees.length > 0 ? (
              filteredEmployees.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((employee, index) => (
                <TableRow key={employee.id}>
                  <TableCell style={{ position: 'sticky', left: 0, background: 'white', zIndex: 1 }}>
                    {index + 1}
                  </TableCell>
                  <TableCell style={{ position: 'sticky', left: 50, background: 'white', zIndex: 1 }}>
                    {employee.name}
                  </TableCell>
                  {assessments.map((assessment, i) => (
                    <TableCell key={i} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {employee[assessment]}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={assessments.length + 2} align="center">
                  <span className='text-gray-500 italic'>No data for now</span>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[10, 25, 50]}
        component="div"
        count={filteredEmployees.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(event, newPage) => setPage(newPage)}
        onRowsPerPageChange={(event) => {
          setRowsPerPage(parseInt(event.target.value, 10));
          setPage(0);
        }}
      />

      <CustomModal open={openSelect} onClose={handleClose}>
        <div className='w-full p-2'>
          <SelectOrganizationOnly role={role} handleClose={handleClose} ORGANIZATION_ID={ORGANIZATION_ID} />
        </div>
      </CustomModal>
    </div>
  );
};

AssessmentTracking.propTypes = {
  role: PropTypes.string.isRequired,
  USER_ID: PropTypes.string.isRequired,
};

export default AssessmentTracking;
