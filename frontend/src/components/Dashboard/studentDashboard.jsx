// frontend/src/components/Dashboard/StudentDashboard.js
import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Button,
  Chip,
} from '@mui/material';
import {
  Person as PersonIcon,
  Work as WorkIcon,
  TrendingUp as TrendingUpIcon,
  School as SchoolIcon,
  Logout as LogoutIcon,
  LocationOn,
  AccessTime,
  AttachMoney,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

const API_BASE_URL = 'http://localhost:8000/api/v1';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);
  const [student, setStudent] = useState(null);
  const [error, setError] = useState(null);
  const [applicationCount, setApplicationCount] = useState(0);
  const [appliedInternships, setAppliedInternships] = useState(new Set());
  const [shortlisted, setShortlisted] = useState([]);

  const studentId = user?.id;

  useEffect(() => {
    if (!studentId) {
      navigate('/login', { replace: true });
      return;
    }
    fetchStudentData();
    fetchRecommendations();
    fetchApplicationCount();     // ✅ only one call
    fetchShortlisted();
  }, [studentId]);

  // ✅ Debug – also re‑fetch when `user` changes (e.g., after login)
  useEffect(() => {
    if (user?.id) {
      fetchApplicationCount();
    }
  }, [user]);

  const fetchStudentData = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/students/${studentId}`);
      setStudent(response.data);
    } catch (err) {
      console.error('Error fetching student:', err);
      setError('Failed to load student data.');
    }
  };

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/recommendations/student/${studentId}?top_k=10`);
      setRecommendations(response.data.recommendations || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      setError('Failed to load recommendations.');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Single definition with debug logs
  const fetchApplicationCount = async () => {
    console.log('📊 Fetching count for studentId:', studentId);
    if (!studentId) {
      console.warn('No student ID available');
      return;
    }
    try {
      const response = await axios.get(`${API_BASE_URL}/students/${studentId}/applications/count`);
      console.log('📊 Count response:', response.data);
      setApplicationCount(response.data.count);
    } catch (err) {
      console.error('Error fetching application count:', err);
    }
  };

  const fetchShortlisted = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/students/${studentId}/shortlist`);
      setShortlisted(response.data);
    } catch (err) {
      console.error('Error fetching shortlisted internships:', err);
    }
  };

  const handleApply = async (internshipId) => {
    if (appliedInternships.has(internshipId)) {
      alert('You have already applied to this internship.');
      return;
    }
    try {
      await axios.post(`${API_BASE_URL}/recommendations/student/${studentId}/feedback`, null, {
        params: { internship_id: internshipId, feedback_type: 'apply' }
      });
      setAppliedInternships(prev => new Set(prev).add(internshipId));
      setApplicationCount(prev => prev + 1);
      alert('Application submitted successfully!');
      fetchRecommendations();
    } catch (err) {
      console.error('Error applying:', err);
      alert('Failed to submit application. Please try again.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Loading & error screens (unchanged)
  if (!studentId && !error) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Checking authentication...</Typography>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading your recommendations...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>Quick Setup Guide:</Typography>
          <Typography variant="body2" paragraph>1. Make sure backend is running on port 8000</Typography>
          <Typography variant="body2" paragraph>2. Create a student account via /signup</Typography>
          <Typography variant="body2" paragraph>3. Add internships to the database</Typography>
          <Button variant="contained" onClick={() => navigate('/signup')} sx={{ mt: 2 }}>
            Go to Signup
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Paper sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item>
            <PersonIcon sx={{ fontSize: 60 }} />
          </Grid>
          <Grid item xs>
            <Typography variant="h4" gutterBottom>
              Welcome, {student?.name || 'Student'}!
            </Typography>
            <Typography variant="subtitle1">
              {student?.university || 'University'} • {student?.major || 'Major'} • CGPA: {student?.cgpa || 'N/A'}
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

      {/* Shortlist Notification */}
      {shortlisted.length > 0 && (
        <Paper sx={{ p: 2, mb: 3, bgcolor: '#e8f5e9', borderLeft: '4px solid #4caf50' }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            🎉 Congratulations! You have been shortlisted!
          </Typography>
          {shortlisted.map((s) => (
            <Typography key={s.internship_id} variant="body2">
              • {s.title} at {s.company} (Rank #{s.rank})
            </Typography>
          ))}
          <Typography variant="body2" sx={{ mt: 1 }}>
            The HR team will contact you soon.
          </Typography>
        </Paper>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>Recommendations</Typography>
                  <Typography variant="h4">{recommendations.length}</Typography>
                </Box>
                <TrendingUpIcon sx={{ fontSize: 40, color: '#4caf50' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>Skills</Typography>
                  <Typography variant="h4">{student?.skills?.length || 0}</Typography>
                </Box>
                <WorkIcon sx={{ fontSize: 40, color: '#2196f3' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>CGPA</Typography>
                  <Typography variant="h4">{student?.cgpa || 'N/A'}</Typography>
                </Box>
                <SchoolIcon sx={{ fontSize: 40, color: '#ff9800' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>Applications</Typography>
                  <Typography variant="h4">{applicationCount}</Typography>
                </Box>
                <WorkIcon sx={{ fontSize: 40, color: '#9c27b0' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recommendations List – unchanged */}
      <Typography variant="h5" gutterBottom sx={{ mt: 2, mb: 2 }}>
        📋 Your Personalized Recommendations
      </Typography>

      {recommendations.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            No recommendations yet
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Add more skills to your profile or wait for internships to be added to the system.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {recommendations.map((rec, idx) => (
            <Grid item xs={12} key={idx}>
              <Card sx={{ '&:hover': { boxShadow: 6 } }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                    <Box flex={1}>
                      <Typography variant="h6" gutterBottom>
                        {rec.internship?.title || 'Internship Position'}
                      </Typography>
                      <Typography variant="subtitle1" color="primary" gutterBottom>
                        {rec.internship?.company || 'Company Name'}
                      </Typography>

                      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
                        <Chip icon={<LocationOn />} label={rec.internship?.location || 'Location'} size="small" />
                        <Chip icon={<AccessTime />} label={`${rec.internship?.duration_months || 0} months`} size="small" />
                        {rec.internship?.stipend && (
                          <Chip icon={<AttachMoney />} label={`$${rec.internship.stipend}/month`} size="small" color="success" />
                        )}
                        <Chip
                          label={`${Math.round((rec.total_score || 0) * 100)}% Match`}
                          color={rec.total_score > 0.7 ? "success" : rec.total_score > 0.4 ? "warning" : "default"}
                          size="small"
                        />
                      </Box>

                      <Typography variant="body2" color="textSecondary" paragraph>
                        {rec.internship?.description?.substring(0, 200)}...
                      </Typography>

                      <Box sx={{ mb: 2 }}>
                        <Typography variant="subtitle2" gutterBottom>Required Skills:</Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          {rec.internship?.skills_required?.slice(0, 5).map((skill, i) => (
                            <Chip key={i} label={skill} size="small" variant="outlined" />
                          ))}
                          {(rec.internship?.skills_required?.length || 0) > 5 && (
                            <Chip label={`+${rec.internship.skills_required.length - 5} more`} size="small" />
                          )}
                        </Box>
                      </Box>

                      {rec.scores && (
                        <Box sx={{ bgcolor: '#f5f5f5', p: 2, borderRadius: 2, mb: 2 }}>
                          <Typography variant="subtitle2" gutterBottom>Match Breakdown:</Typography>
                          <Grid container spacing={2}>
                            <Grid item xs={6}>
                              <Typography variant="caption">Semantic: {Math.round((rec.scores.semantic || 0) * 100)}%</Typography>
                              <Box sx={{ height: 4, bgcolor: '#e0e0e0', borderRadius: 2, mt: 0.5 }}>
                                <Box sx={{ width: `${(rec.scores.semantic || 0) * 100}%`, height: 4, bgcolor: '#667eea', borderRadius: 2 }} />
                              </Box>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography variant="caption">Skills: {Math.round((rec.scores.skill_match || 0) * 100)}%</Typography>
                              <Box sx={{ height: 4, bgcolor: '#e0e0e0', borderRadius: 2, mt: 0.5 }}>
                                <Box sx={{ width: `${(rec.scores.skill_match || 0) * 100}%`, height: 4, bgcolor: '#4caf50', borderRadius: 2 }} />
                              </Box>
                            </Grid>
                          </Grid>
                        </Box>
                      )}
                    </Box>

                    <Button
                      variant="contained"
                      onClick={() => handleApply(rec.internship_id)}
                      disabled={appliedInternships.has(rec.internship_id)}
                      sx={{ ml: 2, minWidth: 120 }}
                    >
                      {appliedInternships.has(rec.internship_id) ? 'Applied' : 'Apply Now'}
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Profile Completion Tip */}
      {student && student.skills?.length < 5 && (
        <Paper sx={{ p: 2, mt: 3, bgcolor: '#fff3e0' }}>
          <Typography variant="body2">
            💡 Tip: Add more skills to your profile to get better internship matches!
          </Typography>
        </Paper>
      )}
    </Container>
  );
};

export default StudentDashboard;