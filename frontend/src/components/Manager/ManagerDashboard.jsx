// frontend/src/components/Manager/ManagerDashboard.jsx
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
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Work as WorkIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

const ManagerDashboard = () => {
  const { user, logout } = useAuth();
  const [internships, setInternships] = useState([]);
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

  useEffect(() => {
    fetchMyInternships();
  }, []);

  const fetchMyInternships = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_BASE_URL}/internships/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setInternships(res.data);
    } catch (err) {
      console.error('Failed to fetch internships', err);
    }
  };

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
      fetchMyInternships();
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
      fetchMyInternships();
      setMessage('🗑️ Internship deleted');
      setTimeout(() => setMessage(''), 3000);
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
            <WorkIcon sx={{ fontSize: 60 }} />
          </Grid>
          <Grid item xs>
            <Typography variant="h4" gutterBottom>
              Manager Dashboard
            </Typography>
            <Typography variant="subtitle1">
              Welcome, {user?.name} ({user?.role})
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

      {/* Stats Card */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>My Internships</Typography>
                  <Typography variant="h4">{internships.length}</Typography>
                </Box>
                <WorkIcon sx={{ fontSize: 40, color: '#4caf50' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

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
        📋 My Internships
      </Typography>
      {internships.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="textSecondary">
            No internships added yet
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Click "Add New Internship" to create your first listing.
          </Typography>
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
                      <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                        {intern.location} • {intern.duration_months} months • Min CGPA: {intern.min_cgpa}
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 1 }}>{intern.description}</Typography>
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="caption" display="block">Skills: {intern.skills_required.join(', ')}</Typography>
                      </Box>
                    </Box>
                    <Box>
                      <IconButton onClick={() => handleOpenDialog(intern)} color="primary">
                        <EditIcon />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(intern._id)} color="error">
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>{editingId ? 'Edit Internship' : 'Add New Internship'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Title" name="title" value={formData.title} onChange={handleChange} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Company" name="company" value={formData.company} onChange={handleChange} required />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Description" name="description" multiline rows={3} value={formData.description} onChange={handleChange} required />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Skills (comma separated)" name="skills_required" value={formData.skills_required} onChange={handleChange} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Location" name="location" value={formData.location} onChange={handleChange} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Duration (months)" type="number" name="duration_months" value={formData.duration_months} onChange={handleChange} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Stipend (monthly)" type="number" name="stipend" value={formData.stipend} onChange={handleChange} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Minimum CGPA" type="number" step="0.1" name="min_cgpa" value={formData.min_cgpa} onChange={handleChange} required />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Application Deadline" type="date" name="application_deadline" value={formData.application_deadline} onChange={handleChange} required InputLabelProps={{ shrink: true }} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? <CircularProgress size={24} /> : (editingId ? 'Update' : 'Create')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
};

export default ManagerDashboard;