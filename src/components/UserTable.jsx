import React, { useEffect, useState, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, TablePagination, Button, TextField
} from '@mui/material';
import { FaPlus, FaTimes } from 'react-icons/fa';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AddUser from './Add-user';
import { useAuth } from '../utils/AuthContext';
import axiosInstance from '../utils/axiosInstance';

const UserTable = ({ role }) => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [organizationName, setOrganizationName] = useState('');
  const [loading, setLoading] = useState(true);
  const [addUserModalOpen, setAddUserModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const fetchUsers = useCallback(async () => {
    if (!user) return;
    const { organizationId, user: userId, role_id } = user;

    try {
      setLoading(true);

      if (role === 'Administrator' && organizationId && userId) {
        const { data } = await axiosInstance.get(
          `organizations/members-of-organization/${organizationId}/admin/${userId}`
        );

        const formatUsers = (usersArray, roleName) =>
          usersArray.map(u => ({ ...u, role: roleName }));

        const admins = formatUsers(data.users.admins, 'Administrator');
        const teachers = formatUsers(data.users.teachers, 'Teacher');
        const students = formatUsers(data.users.students, 'Student');

        const owner = {
          ...data.users.owner,
          role: 'Administrator'
        };

        // Remove owner from admins if already present
        const uniqueAdmins = admins.filter(
          admin => admin.user_id !== owner.user_id
        );

        setUsers([owner, ...uniqueAdmins, ...teachers, ...students]);
        setOrganizationName(data.organization_name);
        toast.success(`${data.organization_name}'s users fetched successfully.`, { toastId: 'fetch-success' });

      } else if (role === 'Teacher' && role_id) {
        const { data } = await axiosInstance.get(`organizations/my_students/${role_id}`);
        setUsers(data.students.map(s => ({ ...s.student, role: 'Student' })));

      } else if (role === 'Super Administrator') {
        const { data } = await axiosInstance.get('auth');
        setUsers(data.users);

      } else {
        toast.info('Please get the right authentication details to proceed');
      }

    } catch (error) {
      if (error.response?.status === 401) {
        toast.error("Unauthorized to view organization's members");
      } else {
        toast.error(error.response?.data?.message || 'Error fetching users');
        console.error(error);
      }
    } finally {
      setLoading(false);
    }
  }, [role, user]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    return users.filter(u =>
      u.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      u.role?.toLowerCase().includes(debouncedSearch.toLowerCase())
    );
  }, [users, debouncedSearch]);

  return (
    <div className="w-full p-6 bg-white rounded-lg">
      <div className="flex flex-wrap items-center justify-between mb-4 gap-3">
        <h2 className="text-2xl font-semibold">{role}'s User Management</h2>
        <TextField
          variant="outlined"
          size="small"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {/* {(role === 'Administrator' || role === 'Super Administrator') && (
          <Button variant="contained" color="primary" onClick={() => setAddUserModalOpen(true)}>
            <FaPlus className="mr-2" /> Add User
          </Button>
        )} */}
      </div>

      <TableContainer component={Paper} className="w-full overflow-x-auto">
        <Table>
          <TableHead className="bg-gray-100">
            <TableRow>
              <TableCell>#</TableCell>
              <TableCell>User Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Organization</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center">Loading...</TableCell>
              </TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">No users found</TableCell>
              </TableRow>
            ) : (
              filteredUsers
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((u, index) => (
                  <TableRow key={u.user_id || index}>
                    <TableCell>{index + 1 + page * rowsPerPage}</TableCell>
                    <TableCell>{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.role}</TableCell>
                    <TableCell>{organizationName}</TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[25, 50, 75, 100]}
        component="div"
        count={filteredUsers.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
      />

      {addUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center w-full bg-black bg-opacity-50">
          <div className="relative w-11/12 p-5 bg-white rounded-lg shadow-lg md:w-1/2 max-h-[700px] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl">Add User</h2>
              <FaTimes className="text-red-600 cursor-pointer" onClick={() => setAddUserModalOpen(false)} />
            </div>
            <AddUser closeModal={() => setAddUserModalOpen(false)} />
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
};

UserTable.propTypes = {
  role: PropTypes.string.isRequired,
};

export default UserTable;
