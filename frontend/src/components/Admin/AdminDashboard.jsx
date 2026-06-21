// frontend/src/components/Admin/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  TextField,
  Alert,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Checkbox,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AdminPanelSettings as AdminIcon,
  Logout as LogoutIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [internships, setInternships] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    description: '',
    skills_required: '',
    location: '',
    duration_months: '',
    stipend: '',
    min_cgpa: '',
    application_deadline: '',
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // State for applicants modal
  const [applicants, setApplicants] = useState([]);
  const [selectedInternshipId, setSelectedInternshipId] = useState(null);
  const [openApplicantsModal, setOpenApplicantsModal] = useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  // Fetch data only after user is available (i.e., logged in)
  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchUsers();
      fetchAllInternships();
    }
  }, [user]);

  const fetchUsers = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      console.error('No token found');
      setError('No authentication token found. Please log in again.');
      return;
    }
    setLoadingUsers(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/internships/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const usersData = Array.isArray(res.data) ? res.data : [];
      console.log('Users fetched:', usersData.length);
      setUsers(usersData);
    } catch (err) {
      console.error('Failed to fetch users', err);
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchAllInternships = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_BASE_URL}/internships/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setInternships(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to fetch internships', err);
    }
  };

  // New: fetch applicants for a specific internship
  const viewApplicants = async (internshipId) => {
    const token = localStorage.getItem('token');
    setLoadingApplicants(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/internships/${internshipId}/applicants`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApplicants(res.data);
      setSelectedInternshipId(internshipId);
      setOpenApplicantsModal(true);
      setSelectedStudentIds([]);
    } catch (err) {
      console.error(err);
      alert('Failed to load applicants');
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleShortlist = async () => {
  if (selectedStudentIds.length === 0) {
    setError('Please select at least one student');
    return;
  }
  const token = localStorage.getItem('token');
  try {
    await axios.post(`${API_BASE_URL}/internships/${selectedInternshipId}/shortlist`,
      { student_ids: selectedStudentIds },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setMessage('✅ Shortlisted successfully!');
    setOpenApplicantsModal(false);
    setSelectedStudentIds([]);
    setTimeout(() => setMessage(''), 3000);
  } catch (err) {
    // Extract the error detail – if it's an object, stringify it
    const detail = err.response?.data?.detail;
    const errorMsg = typeof detail === 'object' ? JSON.stringify(detail) : (detail || err.message);
    setError('Shortlisting failed: ' + errorMsg);
    console.error('Shortlist error:', err.response?.data);
  }
}

  const toggleStudentSelection = (studentId) => {
    setSelectedStudentIds(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  // Handlers for internship CRUD (unchanged)
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleOpenDialog = (internship = null) => {
    if (internship) {
      setEditingId(internship._id);
      setFormData({
        title: internship.title,
        company: internship.company,
        description: internship.description,
        skills_required: internship.skills_required.join(', '),
        location: internship.location,
        duration_months: internship.duration_months,
        stipend: internship.stipend || '',
        min_cgpa: internship.min_cgpa,
        application_deadline: internship.application_deadline.split('T')[0],
      });
    } else {
      setEditingId(null);
      setFormData({
        title: '',
        company: '',
        description: '',
        skills_required: '',
        location: '',
        duration_months: '',
        stipend: '',
        min_cgpa: '',
        application_deadline: '',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const payload = {
        ...formData,
        skills_required: formData.skills_required.split(',').map(s => s.trim()),
        duration_months: parseInt(formData.duration_months),
        stipend: parseFloat(formData.stipend),
        min_cgpa: parseFloat(formData.min_cgpa),
        application_deadline: new Date(formData.application_deadline),
        is_active: true,
        industry: 'Tech',
        experience_level: 'Entry',
      };
      if (editingId) {
        await axios.put(`${API_BASE_URL}/internships/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMessage('✅ Internship updated!');
      } else {
        await axios.post(`${API_BASE_URL}/internships/`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMessage('✅ Internship added!');
      }
      fetchAllInternships();
      handleCloseDialog();
    } catch (err) {
      setMessage('❌ Error: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this internship?')) {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/internships/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchAllInternships();
      setMessage('🗑️ Internship deleted');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const changeUserRole = async (userId, newRole) => {
    const token = localStorage.getItem('token');
    try {
      await axios.put(`${API_BASE_URL}/admin/users/${userId}/role`, { role: newRole }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchUsers();
      setMessage(`User role updated to ${newRole}`);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Error updating role');
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Paper sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item>
            <AdminIcon sx={{ fontSize: 60 }} />
          </Grid>
          <Grid item xs>
            <Typography variant="h4" gutterBottom>
              Admin Dashboard
            </Typography>
            <Typography variant="subtitle1">
              Welcome, {user?.name} (Admin)
            </Typography>
          </Grid>
          <Grid item>
            <Button
              variant="contained"
              onClick={handleLogout}
              startIcon={<LogoutIcon />}
              sx={{ bgcolor: 'rgba(255,255,255,0.2)', '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' } }}
            >
              Logout
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>Total Internships</Typography>
                  <Typography variant="h4">{internships.length}</Typography>
                </Box>
                <AdminIcon sx={{ fontSize: 40, color: '#4caf50' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>Total Users</Typography>
                  <Typography variant="h4">{loadingUsers ? <CircularProgress size={24} /> : users.length}</Typography>
                </Box>
                <AdminIcon sx={{ fontSize: 40, color: '#ff9800' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Error Message */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Message Alert */}
      {message && (
        <Alert severity={message.includes('✅') ? 'success' : 'error'} sx={{ mb: 2 }}>
          {message}
        </Alert>
      )}

      {/* Add Internship Button */}
      <Box sx={{ mb: 3 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
          Add New Internship
        </Button>
      </Box>

      {/* Internships List */}
      <Typography variant="h5" gutterBottom sx={{ mt: 2, mb: 2 }}>
        📋 All Internships
      </Typography>
      {internships.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="textSecondary">No internships added yet</Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {internships.map((intern) => (
            <Grid item xs={12} key={intern._id}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography variant="h6">{intern.title}</Typography>
                      <Typography variant="subtitle1" color="primary">{intern.company}</Typography>
                      <Typography variant="body2" color="textSecondary">{intern.location} • {intern.duration_months} months • Min CGPA: {intern.min_cgpa}</Typography>
                      <Typography variant="body2">{intern.description}</Typography>
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="caption">Skills: {intern.skills_required.join(', ')}</Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button size="small" startIcon={<PeopleIcon />} onClick={() => viewApplicants(intern._id)}>
                        Applicants
                      </Button>
                      <IconButton onClick={() => handleOpenDialog(intern)} color="primary"><EditIcon /></IconButton>
                      <IconButton onClick={() => handleDelete(intern._id)} color="error"><DeleteIcon /></IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Users Table */}
      <Typography variant="h5" gutterBottom sx={{ mt: 4, mb: 2 }}>
        👥 Manage Users
      </Typography>
      <Paper sx={{ overflowX: 'auto' }}>
        {loadingUsers ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u._id}>
                  <TableCell>{u.name}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell><Chip label={u.role} color={u.role === 'admin' ? 'error' : u.role === 'manager' ? 'warning' : 'default'} size="small" /></TableCell>
                  <TableCell>
                    <Button size="small" onClick={() => changeUserRole(u._id, 'student')}>Student</Button>
                    <Button size="small" onClick={() => changeUserRole(u._id, 'manager')}>Manager</Button>
                    <Button size="small" onClick={() => changeUserRole(u._id, 'admin')}>Admin</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Paper>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>{editingId ? 'Edit Internship' : 'Add New Internship'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Title" name="title" value={formData.title} onChange={handleChange} required /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Company" name="company" value={formData.company} onChange={handleChange} required /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Description" name="description" multiline rows={3} value={formData.description} onChange={handleChange} required /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Skills (comma separated)" name="skills_required" value={formData.skills_required} onChange={handleChange} required /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Location" name="location" value={formData.location} onChange={handleChange} required /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Duration (months)" type="number" name="duration_months" value={formData.duration_months} onChange={handleChange} required /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Stipend" type="number" name="stipend" value={formData.stipend} onChange={handleChange} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Min CGPA" type="number" step="0.1" name="min_cgpa" value={formData.min_cgpa} onChange={handleChange} required /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Deadline" type="date" name="application_deadline" value={formData.application_deadline} onChange={handleChange} required InputLabelProps={{ shrink: true }} /></Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={loading}>{loading ? <CircularProgress size={24} /> : (editingId ? 'Update' : 'Create')}</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Applicants Modal */}
      <Dialog open={openApplicantsModal} onClose={() => setOpenApplicantsModal(false)} maxWidth="md" fullWidth>
        <DialogTitle>Applicants for Internship</DialogTitle>
        <DialogContent>
          {loadingApplicants ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress />
            </Box>
          ) : applicants.length === 0 ? (
            <Typography sx={{ p: 2 }}>No applicants yet.</Typography>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedStudentIds.length === 3 && selectedStudentIds.length === applicants.length}
                      indeterminate={selectedStudentIds.length > 0 && selectedStudentIds.length < 3}
                      onChange={() => {
                        if (selectedStudentIds.length === 3) setSelectedStudentIds([]);
                        else setSelectedStudentIds(applicants.slice(0, 3).map(a => a.student_id));
                      }}
                    />
                  </TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Match Score</TableCell>
                  <TableCell>CGPA</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {applicants.map((applicant) => (
                  <TableRow key={applicant.student_id}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedStudentIds.includes(applicant.student_id)}
                        onChange={() => toggleStudentSelection(applicant.student_id)}
                        disabled={!selectedStudentIds.includes(applicant.student_id) && selectedStudentIds.length >= 3}
                      />
                    </TableCell>
                    <TableCell>{applicant.name}</TableCell>
                    <TableCell>{applicant.email}</TableCell>
                    <TableCell>{Math.round(applicant.match_score * 100)}%</TableCell>
                    <TableCell>{applicant.cgpa}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenApplicantsModal(false)}>Cancel</Button>
          <Button onClick={handleShortlist} variant="contained" disabled={selectedStudentIds.length === 0}>
            Shortlist Selected ({selectedStudentIds.length}/3)
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminDashboard;