  import React from 'react';
import {
  Container,
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  AppBar,
  Toolbar,
} from '@mui/material';
import {
  School as SchoolIcon,
  Work as WorkIcon,
  Psychology as PsychologyIcon,
  Speed as SpeedIcon,
  Login as LoginIcon,
  HowToReg as HowToRegIcon,
  Dashboard as DashboardIcon,
  AdminPanelSettings as AdminIcon,
  ManageAccounts as ManagerIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const LandingPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isLoggedIn = !!user;

  const features = [
    {
      icon: <PsychologyIcon sx={{ fontSize: 50, color: '#667eea' }} />,
      title: 'AI-Powered Matching',
      description: 'BERT-based semantic matching finds internships that truly fit your skills and career goals.',
    },
    {
      icon: <SpeedIcon sx={{ fontSize: 50, color: '#667eea' }} />,
      title: 'Smart Recommendations',
      description: 'Get personalized internship recommendations based on your profile and preferences.',
    },
    {
      icon: <WorkIcon sx={{ fontSize: 50, color: '#667eea' }} />,
      title: 'Top Companies',
      description: 'Access internships from Google, Microsoft, Amazon, and hundreds of other top companies.',
    },
    {
      icon: <SchoolIcon sx={{ fontSize: 50, color: '#667eea' }} />,
      title: 'Career Growth',
      description: 'Build your career with data-driven insights and personalized career path suggestions.',
    },
  ];

  const stats = [
    { number: '10,000+', label: 'Active Internships' },
    { number: '500+', label: 'Partner Companies' },
    { number: '50,000+', label: 'Successful Matches' },
    { number: '95%', label: 'Student Satisfaction' },
  ];

  // Role cards data
  const roleCards = [
    {
      title: 'Student',
      icon: <SchoolIcon sx={{ fontSize: 60, color: '#667eea' }} />,
      description: 'Find personalized internship recommendations based on your skills and preferences.',
      buttonText: 'Student Login',
      buttonAction: () => navigate('/login'),
      signupText: 'New student? Sign up',
      signupAction: () => navigate('/signup'),
    },
    {
      title: 'Manager',
      icon: <ManagerIcon sx={{ fontSize: 60, color: '#667eea' }} />,
      description: 'Post and manage internship listings for your company.',
      buttonText: 'Manager Login',
      buttonAction: () => navigate('/login'),
      signupText: 'New manager? Request access',
      signupAction: () => navigate('/signup'),
    },
    {
      title: 'Admin',
      icon: <AdminIcon sx={{ fontSize: 60, color: '#667eea' }} />,
      description: 'Full control over users, roles, and all internship listings.',
      buttonText: 'Admin Login',
      buttonAction: () => navigate('/login'),
      signupText: 'Admin access',
      signupAction: () => console.log('Admin signup (restricted)'),
    },
  ];

  const handleGetStarted = () => {
    if (isLoggedIn) {
      // Redirect to the appropriate dashboard based on role
      switch (user?.role) {
        case 'admin':
          navigate('/admin');
          break;
        case 'manager':
          navigate('/manager');
          break;
        default:
          navigate('/dashboard');
      }
    } else {
      navigate('/signup');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Determine which dashboard button to show in the navbar
  const getDashboardButton = () => {
    if (!user) return null;
    switch (user.role) {
      case 'admin':
        return { text: 'Admin Panel', icon: <AdminIcon />, path: '/admin' };
      case 'manager':
        return { text: 'Manage Internships', icon: <ManagerIcon />, path: '/manager' };
      default:
        return { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' };
    }
  };

  const dashboardBtn = getDashboardButton();

  return (
    <Box>
      {/* Navigation Bar */}
      <AppBar
        position="fixed"
        color="transparent"
        elevation={0}
        sx={{ backdropFilter: 'blur(20px)', bgcolor: 'rgba(255,255,255,0.95)' }}
      >
        <Toolbar>
          <Typography
            variant="h6"
            sx={{
              flexGrow: 1,
              fontWeight: 'bold',
              color: '#667eea',
              cursor: 'pointer',
            }}
            onClick={() => navigate('/')}
          >
            InternshipMatch AI
          </Typography>
          {isLoggedIn ? (
            <>
              {dashboardBtn && (
                <Button
                  color="primary"
                  onClick={() => navigate(dashboardBtn.path)}
                  startIcon={dashboardBtn.icon}
                >
                  {dashboardBtn.text}
                </Button>
              )}
              <Button variant="outlined" color="primary" onClick={handleLogout} sx={{ ml: 2 }}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button color="primary" onClick={() => navigate('/login')} startIcon={<LoginIcon />}>
                Login
              </Button>
              <Button variant="contained" onClick={() => navigate('/signup')} sx={{ ml: 2 }}>
                Sign Up
              </Button>
            </>
          )}
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          pt: 8,
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h2" gutterBottom sx={{ fontWeight: 'bold' }}>
                Find Your Dream Internship
              </Typography>
              <Typography variant="h5" gutterBottom sx={{ opacity: 0.9 }}>
                Powered by BERT-based semantic matching technology
              </Typography>
              <Typography variant="body1" paragraph sx={{ opacity: 0.8, mt: 2 }}>
                Get personalized internship recommendations that match your skills,
                experience, and career aspirations using advanced AI.
              </Typography>
              <Box sx={{ mt: 4 }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleGetStarted}
                  sx={{
                    bgcolor: 'white',
                    color: '#667eea',
                    mr: 2,
                    '&:hover': { bgcolor: '#f0f0f0' },
                  }}
                >
                  {isLoggedIn ? 'Go to Dashboard' : 'Get Started Free'}
                </Button>
                {!isLoggedIn && (
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => navigate('/login')}
                    sx={{ color: 'white', borderColor: 'white' }}
                  >
                    Login
                  </Button>
                )}
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box
                component="img"
                src="https://via.placeholder.com/500x400?text=AI+Internship+Matching"
                sx={{
                  width: '100%',
                  borderRadius: 4,
                  boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
                }}
                alt="Hero"
              />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* NEW: Role Cards Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" align="center" gutterBottom sx={{ fontWeight: 'bold' }}>
          Choose Your Role
        </Typography>
        <Typography variant="h6" align="center" color="textSecondary" paragraph sx={{ mb: 6 }}>
          InternshipMatch AI serves three types of users. Select your role to get started.
        </Typography>
        <Grid container spacing={4}>
          {roleCards.map((card, idx) => (
            <Grid item xs={12} md={4} key={idx}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', transition: '0.3s', '&:hover': { transform: 'translateY(-5px)', boxShadow: 6 } }}>
                <CardContent sx={{ flexGrow: 1, textAlign: 'center' }}>
                  <Box sx={{ mb: 2 }}>{card.icon}</Box>
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
                    {card.title}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                    {card.description}
                  </Typography>
                </CardContent>
                <CardActions sx={{ justifyContent: 'center', pb: 3 }}>
                  <Button variant="contained" onClick={card.buttonAction} sx={{ backgroundColor: '#667eea' }}>
                    {card.buttonText}
                  </Button>
                  <Button variant="text" onClick={card.signupAction} sx={{ color: '#667eea' }}>
                    {card.signupText}
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Stats Section (keep your existing stats) */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={4}>
          {stats.map((stat, idx) => (
            <Grid item xs={6} md={3} key={idx}>
              <Box textAlign="center">
                <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#667eea' }}>
                  {stat.number}
                </Typography>
                <Typography variant="body1" color="textSecondary">
                  {stat.label}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Features Section (keep your existing features) */}
      <Box sx={{ bgcolor: '#f5f5f5', py: 8 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" align="center" gutterBottom sx={{ fontWeight: 'bold' }}>
            Why Choose InternshipMatch AI?
          </Typography>
          <Typography variant="h6" align="center" color="textSecondary" paragraph sx={{ mb: 6 }}>
            Advanced AI technology to help you find the perfect internship
          </Typography>
          <Grid container spacing={4}>
            {features.map((feature, idx) => (
              <Grid item xs={12} md={3} key={idx}>
                <Card sx={{ height: '100%', textAlign: 'center', p: 2 }}>
                  <CardContent>
                    <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                    <Typography variant="h6" gutterBottom>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* How It Works Section (keep your existing) */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" align="center" gutterBottom sx={{ fontWeight: 'bold' }}>
          How It Works
        </Typography>
        <Typography variant="h6" align="center" color="textSecondary" paragraph sx={{ mb: 6 }}>
          Three simple steps to your dream internship
        </Typography>
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Box textAlign="center">
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  bgcolor: '#667eea',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 36,
                  fontWeight: 'bold',
                  margin: '0 auto 16px',
                }}
              >
                1
              </Box>
              <Typography variant="h6" gutterBottom>
                Create Your Profile
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Upload your resume and add your skills, experience, and preferences
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box textAlign="center">
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  bgcolor: '#667eea',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 36,
                  fontWeight: 'bold',
                  margin: '0 auto 16px',
                }}
              >
                2
              </Box>
              <Typography variant="h6" gutterBottom>
                AI Analyzes Your Profile
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Our BERT model matches your profile with thousands of internships
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box textAlign="center">
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  bgcolor: '#667eea',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 36,
                  fontWeight: 'bold',
                  margin: '0 auto 16px',
                }}
              >
                3
              </Box>
              <Typography variant="h6" gutterBottom>
                Get Matched & Apply
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Receive personalized recommendations and apply with one click
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* CTA Section (keep your existing) */}
      <Box sx={{ bgcolor: '#667eea', color: 'white', py: 8 }}>
        <Container maxWidth="md" textAlign="center">
          <Typography variant="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
            Ready to Start Your Career?
          </Typography>
          <Typography variant="h6" paragraph sx={{ opacity: 0.9, mb: 4 }}>
            Join thousands of students who found their dream internships through our platform
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={handleGetStarted}
            sx={{
              bgcolor: 'white',
              color: '#667eea',
              px: 4,
              py: 1.5,
              fontSize: '1.1rem',
              '&:hover': { bgcolor: '#f0f0f0' },
            }}
          >
            {isLoggedIn ? 'Go to Dashboard' : 'Sign Up Now - It\'s Free!'}
          </Button>
        </Container>
      </Box>

      {/* Footer (keep your existing) */}
      <Box sx={{ bgcolor: '#1a1a2e', color: 'white', py: 4 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" gutterBottom>
                InternshipMatch AI
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.7 }}>
                Find your dream internship with AI-powered matching technology.
              </Typography>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="subtitle2" gutterBottom>
                Product
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.7 }}>Features</Typography>
              <Typography variant="body2" sx={{ opacity: 0.7 }}>Pricing</Typography>
              <Typography variant="body2" sx={{ opacity: 0.7 }}>FAQ</Typography>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="subtitle2" gutterBottom>
                Company
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.7 }}>About</Typography>
              <Typography variant="body2" sx={{ opacity: 0.7 }}>Contact</Typography>
              <Typography variant="body2" sx={{ opacity: 0.7 }}>Careers</Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="subtitle2" gutterBottom>
                Legal
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.7 }}>Privacy Policy</Typography>
              <Typography variant="body2" sx={{ opacity: 0.7 }}>Terms of Service</Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;