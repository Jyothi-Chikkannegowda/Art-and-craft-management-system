import React, { useState } from 'react';
import axios from 'axios';
import { 
  TextField, 
  Button, 
  Select, 
  MenuItem, 
  FormControl, 
  InputLabel, 
  FormHelperText,
  Container,
  Typography,
  Box,
  Paper,
  Avatar,
  Grid,
  Alert,
  Snackbar,
  CircularProgress,
  Fade,
  Slide,
  alpha
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { AccountCircle, CloudUpload, Brush, Palette } from '@mui/icons-material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { styled } from '@mui/material/styles';

// Custom theme with gradient colors
const theme = createTheme({
  palette: {
    primary: {
      main: '#667eea',
      light: '#84a0f7',
      dark: '#5a6fd8',
    },
    secondary: {
      main: '#764ba2',
      light: '#8a64b8',
      dark: '#6a4190',
    },
    background: {
      default: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
});

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

const SignUpForm = () => {
  const [formData, setFormData] = useState({
    artist_id: '',
    first_name: '',
    last_name: '',
    type_of_user: '',
    email: '',
    password: '',
    contact_no: '',
    username: ''
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    if (error) setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        setError('Please select a valid image file (JPEG, PNG, GIF)');
        setOpenSnackbar(true);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('File size should be less than 5MB');
        setOpenSnackbar(true);
        return;
      }
      setProfilePicture(file);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.artist_id.trim()) newErrors.artist_id = 'Artist ID is required';
    if (!formData.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required';
    if (!formData.type_of_user) newErrors.type_of_user = 'Please select user type';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (!formData.contact_no.trim()) newErrors.contact_no = 'Contact number is required';
    if (!formData.username.trim()) newErrors.username = 'Username is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setError('Please fix the errors above');
      setOpenSnackbar(true);
      return;
    }

    setLoading(true);
    setError('');

    const submitData = new FormData();
    Object.keys(formData).forEach(key => {
      submitData.append(key, formData[key]);
    });
    if (profilePicture) {
      submitData.append('profile_picture', profilePicture);
    }

    try {
      const response = await axios.post('http://localhost:5000/signup', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });

      if (response.status === 201) {
        setSuccess('Registration successful! Redirecting to login...');
        setOpenSnackbar(true);
        
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (error) {
      console.error('Registration error:', error);
      
      let errorMessage = 'Registration failed. Please try again.';
      
      if (error.response) {
        if (error.response.status === 409) {
          errorMessage = 'User with this ID or email already exists.';
        } else if (error.response.status === 400) {
          errorMessage = error.response.data.message || 'Please check your input data.';
        } else if (error.response.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        } else {
          errorMessage = error.response.data.message || `Error: ${error.response.status}`;
        }
      } else if (error.request) {
        errorMessage = 'No response from server. Please check if the backend is running.';
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout. Please try again.';
      } else {
        errorMessage = error.message || 'Network error occurred.';
      }
      
      setError(errorMessage);
      setOpenSnackbar(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
    if (success) {
      setSuccess('');
    }
  };

  const resetForm = () => {
    setFormData({
      artist_id: '',
      first_name: '',
      last_name: '',
      type_of_user: '',
      email: '',
      password: '',
      contact_no: '',
      username: ''
    });
    setProfilePicture(null);
    setErrors({});
    setError('');
  };

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: 4,
        }}
      >
        {/* Main Container */}
        <Container component="main" maxWidth="md">
          <Fade in timeout={800}>
            <Box>
              {/* Header Section */}
              <Box sx={{ textAlign: "center", mb: 4 }}>
                <Slide in timeout={1000} direction="down">
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: "bold",
                      color: "white",
                      mb: 1,
                      textShadow: "0 4px 20px rgba(0,0,0,0.3)",
                    }}
                  >
                    Join Our Creative
                  </Typography>
                </Slide>
                <Slide in timeout={1200} direction="down">
                  <Typography
                    variant="h4"
                    sx={{
                      color: alpha("#fff", 0.9),
                      fontWeight: "bold",
                      mb: 1,
                      background: "linear-gradient(45deg, #ff6b6b, #4ecdc4)",
                      backgroundClip: "text",
                      WebkitBackgroundClip: "text",
                      color: "transparent",
                    }}
                  >
                    Community
                  </Typography>
                </Slide>
                <Slide in timeout={1400} direction="down">
                  <Typography
                    variant="h6"
                    sx={{
                      color: alpha("#fff", 0.8),
                      fontWeight: 300,
                    }}
                  >
                    Create your account and start your artistic journey
                  </Typography>
                </Slide>
              </Box>

              {/* Signup Form Card */}
              <Slide in timeout={1600} direction="up">
                <Paper
                  elevation={24}
                  sx={{
                    p: 4,
                    borderRadius: 4,
                    background: "linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,255,255,0.98))",
                    backdropFilter: "blur(20px)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    boxShadow: "0 25px 50px rgba(0,0,0,0.2)",
                  }}
                >
                  {/* Form Header */}
                  <Box sx={{ textAlign: "center", mb: 4 }}>
                    <Avatar
                      sx={{
                        m: "0 auto 16px",
                        bgcolor: "primary.main",
                        width: 60,
                        height: 60,
                        background: "linear-gradient(45deg, #667eea, #764ba2)",
                      }}
                    >
                      <AccountCircle sx={{ fontSize: 30 }} />
                    </Avatar>
                    <Typography
                      component="h1"
                      variant="h4"
                      sx={{
                        fontWeight: "bold",
                        background: "linear-gradient(45deg, #667eea, #764ba2)",
                        backgroundClip: "text",
                        WebkitBackgroundClip: "text",
                        color: "transparent",
                        mb: 1,
                      }}
                    >
                      Create Account
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Join our artistic community today
                    </Typography>
                  </Box>

                  {/* Error Alert */}
                  {error && (
                    <Alert 
                      severity="error" 
                      sx={{ 
                        mb: 3,
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: "error.light",
                      }}
                    >
                      {error}
                    </Alert>
                  )}

                  {/* Signup Form */}
                  <Box component="form" onSubmit={handleSubmit} noValidate>
                    <Grid container spacing={3}>
                      {/* Artist ID */}
                      <Grid item xs={12} sm={6}>
                        <TextField
                          required
                          fullWidth
                          label="Artist ID"
                          name="artist_id"
                          value={formData.artist_id}
                          onChange={handleChange}
                          error={!!errors.artist_id}
                          helperText={errors.artist_id}
                          disabled={loading}
                          variant="outlined"
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2,
                              "&:hover fieldset": {
                                borderColor: "primary.main",
                              },
                            },
                          }}
                        />
                      </Grid>

                      {/* Username */}
                      <Grid item xs={12} sm={6}>
                        <TextField
                          required
                          fullWidth
                          label="Username"
                          name="username"
                          value={formData.username}
                          onChange={handleChange}
                          error={!!errors.username}
                          helperText={errors.username}
                          disabled={loading}
                          variant="outlined"
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2,
                              "&:hover fieldset": {
                                borderColor: "primary.main",
                              },
                            },
                          }}
                        />
                      </Grid>

                      {/* First Name */}
                      <Grid item xs={12} sm={6}>
                        <TextField
                          required
                          fullWidth
                          label="First Name"
                          name="first_name"
                          value={formData.first_name}
                          onChange={handleChange}
                          error={!!errors.first_name}
                          helperText={errors.first_name}
                          disabled={loading}
                          variant="outlined"
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2,
                              "&:hover fieldset": {
                                borderColor: "primary.main",
                              },
                            },
                          }}
                        />
                      </Grid>

                      {/* Last Name */}
                      <Grid item xs={12} sm={6}>
                        <TextField
                          required
                          fullWidth
                          label="Last Name"
                          name="last_name"
                          value={formData.last_name}
                          onChange={handleChange}
                          error={!!errors.last_name}
                          helperText={errors.last_name}
                          disabled={loading}
                          variant="outlined"
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2,
                              "&:hover fieldset": {
                                borderColor: "primary.main",
                              },
                            },
                          }}
                        />
                      </Grid>

                      {/* User Type */}
                      <Grid item xs={12} sm={6}>
                        <FormControl fullWidth required error={!!errors.type_of_user} disabled={loading}>
                          <InputLabel>I am a...</InputLabel>
                          <Select
                            name="type_of_user"
                            value={formData.type_of_user}
                            onChange={handleChange}
                            label="I am a..."
                            variant="outlined"
                            sx={{
                              borderRadius: 2,
                              "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: errors.type_of_user ? "error.main" : "rgba(0,0,0,0.23)",
                              },
                            }}
                          >
                            <MenuItem value="artist">
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Brush sx={{ fontSize: 20, color: "primary.main" }} />
                                Artist
                              </Box>
                            </MenuItem>
                            <MenuItem value="user">
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Palette sx={{ fontSize: 20, color: "secondary.main" }} />
                                Art Lover
                              </Box>
                            </MenuItem>
                          </Select>
                          <FormHelperText>{errors.type_of_user}</FormHelperText>
                        </FormControl>
                      </Grid>

                      {/* Contact Number */}
                      <Grid item xs={12} sm={6}>
                        <TextField
                          required
                          fullWidth
                          label="Contact Number"
                          name="contact_no"
                          value={formData.contact_no}
                          onChange={handleChange}
                          error={!!errors.contact_no}
                          helperText={errors.contact_no}
                          disabled={loading}
                          variant="outlined"
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2,
                              "&:hover fieldset": {
                                borderColor: "primary.main",
                              },
                            },
                          }}
                        />
                      </Grid>

                      {/* Email */}
                      <Grid item xs={12}>
                        <TextField
                          required
                          fullWidth
                          label="Email Address"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          error={!!errors.email}
                          helperText={errors.email}
                          disabled={loading}
                          variant="outlined"
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2,
                              "&:hover fieldset": {
                                borderColor: "primary.main",
                              },
                            },
                          }}
                        />
                      </Grid>

                      {/* Password */}
                      <Grid item xs={12}>
                        <TextField
                          required
                          fullWidth
                          label="Password"
                          name="password"
                          type="password"
                          value={formData.password}
                          onChange={handleChange}
                          error={!!errors.password}
                          helperText={errors.password}
                          disabled={loading}
                          variant="outlined"
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2,
                              "&:hover fieldset": {
                                borderColor: "primary.main",
                              },
                            },
                          }}
                        />
                      </Grid>

                      {/* Profile Picture Upload */}
                      <Grid item xs={12}>
                        <Button
                          component="label"
                          fullWidth
                          variant="outlined"
                          startIcon={<CloudUpload />}
                          disabled={loading}
                          sx={{ 
                            py: 1.5,
                            borderRadius: 2,
                            borderColor: profilePicture ? 'success.main' : 'grey.400',
                            color: profilePicture ? 'success.main' : 'inherit',
                            "&:hover": {
                              borderColor: profilePicture ? 'success.dark' : 'primary.main',
                              backgroundColor: profilePicture ? 'success.light' : 'action.hover',
                            }
                          }}
                        >
                          {profilePicture ? profilePicture.name : 'Upload Profile Picture'}
                          <VisuallyHiddenInput 
                            type="file" 
                            onChange={handleFileChange}
                            accept="image/*"
                          />
                        </Button>
                        <FormHelperText>
                          {profilePicture ? 
                            'File selected: ' + profilePicture.name : 
                            'Optional: Upload a profile picture (JPEG, PNG, GIF, max 5MB)'
                          }
                        </FormHelperText>
                      </Grid>
                    </Grid>

                    {/* Action Buttons */}
                    <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        disabled={loading}
                        sx={{
                          py: 1.5,
                          borderRadius: 2,
                          fontSize: "1.1rem",
                          fontWeight: "bold",
                          background: "linear-gradient(45deg, #667eea, #764ba2)",
                          boxShadow: "0 8px 25px rgba(102, 126, 234, 0.3)",
                          "&:hover": {
                            background: "linear-gradient(45deg, #5a6fd8, #6a4190)",
                            boxShadow: "0 12px 35px rgba(102, 126, 234, 0.4)",
                            transform: "translateY(-2px)",
                          },
                          "&:disabled": {
                            background: "grey.300",
                          },
                          transition: "all 0.3s ease",
                        }}
                      >
                        {loading ? <CircularProgress size={24} /> : 'Create Account'}
                      </Button>
                      <Button
                        fullWidth
                        variant="outlined"
                        onClick={resetForm}
                        disabled={loading}
                        sx={{
                          py: 1.5,
                          borderRadius: 2,
                          borderColor: 'primary.main',
                          color: 'primary.main',
                          "&:hover": {
                            backgroundColor: 'primary.light',
                            borderColor: 'primary.dark',
                            transform: "translateY(-2px)",
                          },
                          transition: "all 0.3s ease",
                        }}
                      >
                        Clear Form
                      </Button>
                    </Box>

                    {/* Login Link */}
                    <Box sx={{ mt: 3, textAlign: 'center' }}>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        Already have an account?{" "}
                        <Button 
                          onClick={() => navigate('/login')}
                          sx={{ 
                            textTransform: 'none',
                            color: "primary.main",
                            fontWeight: "bold",
                            "&:hover": {
                              textDecoration: "underline",
                              backgroundColor: 'transparent',
                            },
                          }}
                        >
                          Sign in here
                        </Button>
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </Slide>

              {/* Footer Note */}
              <Fade in timeout={2000}>
                <Typography
                  variant="caption"
                  sx={{
                    display: "block",
                    textAlign: "center",
                    mt: 3,
                    color: alpha("#fff", 0.7),
                  }}
                >
                  © 2025 Artistic Creations. Unleash your creativity.
                </Typography>
              </Fade>
            </Box>
          </Fade>
        </Container>

        {/* Snackbar */}
        <Snackbar
          open={openSnackbar}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert 
            onClose={handleCloseSnackbar} 
            severity={error ? 'error' : 'success'} 
            sx={{ 
              width: '100%',
              borderRadius: 2,
              boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
            }}
          >
            {error || success}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
};

export default SignUpForm;