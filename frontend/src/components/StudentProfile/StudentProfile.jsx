import React, { useState } from 'react';
import {
  Paper,
  TextField,
  Button,
  Grid,
  Typography,
  Chip,
  Box,
  IconButton,
  Alert,
  LinearProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  CloudUpload as CloudUploadIcon,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { studentAPI } from '../../services/api.jsx';

const StudentProfile = ({ student, onUpdate }) => {
  const [formData, setFormData] = useState(student);
  const [newSkill, setNewSkill] = useState('');
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);

  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
    onDrop: handleResumeUpload,
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddSkill = () => {
    if (newSkill && !formData.skills.includes(newSkill)) {
      setFormData({
        ...formData,
        skills: [...formData.skills, newSkill],
      });
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(skill => skill !== skillToRemove),
    });
  };

  const handleSubmit = async () => {
    try {
      await studentAPI.updateStudent(student._id, formData);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      onUpdate();
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update profile' });
    }
  };

  async function handleResumeUpload(acceptedFiles) {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);
    try {
      await studentAPI.uploadResume(student._id, file);
      setMessage({ type: 'success', text: 'Resume uploaded and processed successfully!' });
      onUpdate();
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to upload resume' });
    } finally {
      setUploading(false);
    }
  }

  return (
    <Paper sx={{ p: 3 }}>
      {message && (
        <Alert severity={message.type} sx={{ mb: 2 }} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Typography variant="h6" gutterBottom>
        Personal Information
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Email"
            name="email"
            value={formData.email}
            onChange={handleChange}
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="University"
            name="university"
            value={formData.university}
            onChange={handleChange}
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Major"
            name="major"
            value={formData.major}
            onChange={handleChange}
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="CGPA"
            name="cgpa"
            type="number"
            inputProps={{ step: 0.01, min: 0, max: 4 }}
            value={formData.cgpa}
            onChange={handleChange}
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Graduation Year"
            name="graduation_year"
            type="number"
            value={formData.graduation_year}
            onChange={handleChange}
          />
        </Grid>
        
        <Grid item xs={12}>
          <Typography variant="subtitle1" gutterBottom>
            Skills
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
            {formData.skills.map((skill, idx) => (
              <Chip
                key={idx}
                label={skill}
                onDelete={() => handleRemoveSkill(skill)}
              />
            ))}
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              size="small"
              label="Add Skill"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
            />
            <IconButton onClick={handleAddSkill} color="primary">
              <AddIcon />
            </IconButton>
          </Box>
        </Grid>
        
        <Grid item xs={12}>
          <Typography variant="subtitle1" gutterBottom>
            Resume Upload
          </Typography>
          <Box
            {...getRootProps()}
            sx={{
              border: '2px dashed #ccc',
              borderRadius: 2,
              p: 3,
              textAlign: 'center',
              cursor: 'pointer',
              '&:hover': { borderColor: 'primary.main' },
            }}
          >
            <input {...getInputProps()} />
            <CloudUploadIcon sx={{ fontSize: 48, color: 'action.active', mb: 1 }} />
            <Typography>
              Drag & drop your resume here, or click to select
            </Typography>
            <Typography variant="caption" color="textSecondary">
              (PDF only)
            </Typography>
          </Box>
          {uploading && <LinearProgress sx={{ mt: 2 }} />}
          {formData.resume_text && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Resume uploaded and processed successfully!
            </Alert>
          )}
        </Grid>
        
        <Grid item xs={12}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmit}
            sx={{ mr: 2 }}
          >
            Save Changes
          </Button>
          <Button variant="outlined" onClick={() => setFormData(student)}>
            Cancel
          </Button>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default StudentProfile;