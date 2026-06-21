import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  Grid,
  Box,
  LinearProgress,
  IconButton,
  Collapse,
  Rating,
} from '@mui/material';
import {
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Send as SendIcon,
  ExpandMore as ExpandMoreIcon,
  LocationOn as LocationIcon,
  AttachMoney as MoneyIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';

const RecommendationCard = ({ recommendation, onFeedback }) => {
  const [expanded, setExpanded] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState(false);
  const internship = recommendation.internship;
  const scores = recommendation.scores;

  const handleFeedback = (type) => {
    if (!feedbackGiven) {
      onFeedback(internship._id, type);
      setFeedbackGiven(true);
    }
  };

  const matchPercentage = Math.round(recommendation.total_score * 100);

  return (
    <Card sx={{ mb: 2, position: 'relative' }}>
      {/* Match Score Badge */}
      <Box
        sx={{
          position: 'absolute',
          top: 16,
          right: 16,
          bgcolor: matchPercentage > 80 ? 'success.main' : matchPercentage > 60 ? 'warning.main' : 'error.main',
          color: 'white',
          borderRadius: 2,
          px: 1.5,
          py: 0.5,
          fontWeight: 'bold',
        }}
      >
        {matchPercentage}% Match
      </Box>

      <CardContent>
        <Typography variant="h5" component="div">
          {internship.title}
        </Typography>
        
        <Typography variant="subtitle1" color="textSecondary" gutterBottom>
          {internship.company}
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
          <Chip
            icon={<LocationIcon />}
            label={internship.location}
            size="small"
          />
          <Chip
            icon={<ScheduleIcon />}
            label={`${internship.duration_months} months`}
            size="small"
          />
          {internship.stipend && (
            <Chip
              icon={<MoneyIcon />}
              label={`₹${internship.stipend}/month`}
              size="small"
            />
          )}
        </Box>

        <Typography variant="body2" paragraph>
          {internship.description.substring(0, 200)}...
        </Typography>

        {/* Skills Required */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Required Skills:
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {internship.skills_required.map((skill, idx) => (
              <Chip key={idx} label={skill} size="small" variant="outlined" />
            ))}
          </Box>
        </Box>

        {/* Score Breakdown */}
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Match Breakdown:
          </Typography>
          <Grid container spacing={1}>
            <Grid item xs={6}>
              <Typography variant="caption">Semantic Match:</Typography>
              <LinearProgress
                variant="determinate"
                value={scores.semantic * 100}
                sx={{ height: 6, borderRadius: 3 }}
              />
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption">Skills Match:</Typography>
              <LinearProgress
                variant="determinate"
                value={scores.skill_match * 100}
                sx={{ height: 6, borderRadius: 3 }}
              />
            </Grid>
          </Grid>
        </Box>

        {/* Expandable Details */}
        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Requirements:
            </Typography>
            <ul>
              {internship.requirements.map((req, idx) => (
                <li key={idx}>
                  <Typography variant="body2">{req}</Typography>
                </li>
              ))}
            </ul>
            <Typography variant="body2" color="textSecondary">
              Minimum CGPA Required: {internship.min_cgpa}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Application Deadline: {new Date(internship.application_deadline).toLocaleDateString()}
            </Typography>
          </Box>
        </Collapse>
      </CardContent>

      <CardActions>
        <IconButton
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
        >
          <ExpandMoreIcon />
        </IconButton>
        
        <Box sx={{ flex: 1 }} />
        
        <Button
          size="small"
          color="primary"
          startIcon={<SendIcon />}
          onClick={() => handleFeedback('apply')}
          disabled={feedbackGiven}
        >
          Apply Now
        </Button>
        
        <IconButton
          color="success"
          onClick={() => handleFeedback('like')}
          disabled={feedbackGiven}
        >
          <ThumbUpIcon />
        </IconButton>
        
        <IconButton
          color="error"
          onClick={() => handleFeedback('dislike')}
          disabled={feedbackGiven}
        >
          <ThumbDownIcon />
        </IconButton>
      </CardActions>
    </Card>
  );
};

const RecommendationList = ({ recommendations, onFeedback, loading }) => {
  if (loading) {
    return <LinearProgress />;
  }

  if (recommendations.length === 0) {
    return (
      <Card>
        <CardContent>
          <Typography align="center" color="textSecondary">
            No recommendations available at the moment. Please update your profile.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <div>
      {recommendations.map((rec, idx) => (
        <RecommendationCard
          key={rec.internship_id}
          recommendation={rec}
          onFeedback={onFeedback}
        />
      ))}
    </div>
  );
};

export default RecommendationList;