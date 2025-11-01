import React, { useState } from "react";
import {
  Link,
  Typography,
  Grid,
  Checkbox,
  FormControlLabel,
  Button,
  TextField,
  Avatar,
  CssBaseline,
  Box,
  Container,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
  Snackbar,
  Paper,
  Fade,
  Slide,
  alpha
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import {
  LockOutlined,
  Brush,
  Palette,
  Gradient
} from "@mui/icons-material";
import axios from "axios";
import { useNavigate } from "react-router-dom";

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

const Login = () => {
  const navigate = useNavigate();

  const [loginData, setLoginData] = useState({
    artist_id: "",
    password: "",
    type_of_user: "",
  });

  const [error, setError] = useState("");
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLoginData({
      ...loginData,
      [name]: value,
    });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!loginData.artist_id || !loginData.password || !loginData.type_of_user) {
      setError("Please fill in all fields");
      setOpenSnackbar(true);
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        `http://localhost:5000/login`,
        loginData,
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      if (response && response.data && response.data.access_token) {
        console.log("Login successful!", response.data);
        localStorage.setItem("token", response.data.access_token);
        localStorage.setItem("artist_id", loginData.artist_id);
        localStorage.setItem("type_of_user", loginData.type_of_user);

        // Navigate based on type_of_user
        if (loginData.type_of_user === "artist") {
          navigate("/art-details");
        } else if (loginData.type_of_user === "user") {
          navigate("/user-home");
        } else if (loginData.type_of_user === "admin") {
          navigate("/admins-home");
        }
        
      } else {
        const errorMsg = response.data.message || "Login failed";
        setError(errorMsg);
        setOpenSnackbar(true);
      }
    } catch (error) {
      console.error("An error occurred:", error);
      
      let errorMessage = "An error occurred during login";
      
      if (error.response) {
        if (error.response.status === 404) {
          errorMessage = "Login endpoint not found. Please check the server URL.";
        } else if (error.response.status === 401) {
          errorMessage = "Invalid credentials. Please check your ID and password.";
        } else if (error.response.status === 500) {
          errorMessage = "Server error. Please try again later.";
        } else {
          errorMessage = error.response.data.message || `Error: ${error.response.status}`;
        }
      } else if (error.request) {
        errorMessage = "No response from server. Please check if the backend is running.";
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = "Request timeout. Please try again.";
      } else {
        errorMessage = error.message || "Network error. Please check your connection.";
      }
      
      setError(errorMessage);
      setOpenSnackbar(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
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
        <CssBaseline />
        
        {/* Main Container */}
        <Container component="main" maxWidth="sm">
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
                    Welcome Back
                  </Typography>
                </Slide>
                <Slide in timeout={1200} direction="down">
                  <Typography
                    variant="h6"
                    sx={{
                      color: alpha("#fff", 0.8),
                      fontWeight: 300,
                    }}
                  >
                    Sign in to your Artistic Creations account
                  </Typography>
                </Slide>
              </Box>

              {/* Login Form Card */}
              <Slide in timeout={1400} direction="up">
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
                  <Box sx={{ textAlign: "center", mb: 3 }}>
                    <Avatar
                      sx={{
                        m: "0 auto 16px",
                        bgcolor: "primary.main",
                        width: 60,
                        height: 60,
                        background: "linear-gradient(45deg, #667eea, #764ba2)",
                      }}
                    >
                      <LockOutlined sx={{ fontSize: 30 }} />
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
                      Sign In
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Access your creative workspace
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

                  {/* Login Form */}
                  <Box component="form" onSubmit={handleSubmit} noValidate>
                    <Grid container spacing={2.5}>
                      {/* Artist ID Field */}
                      <Grid item xs={12}>
                        <TextField
                          type="text"
                          name="artist_id"
                          value={loginData.artist_id}
                          onChange={handleChange}
                          required
                          fullWidth
                          id="artist_id"
                          label="Artist ID"
                          autoFocus
                          error={!!error}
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

                      {/* Password Field */}
                      <Grid item xs={12}>
                        <TextField
                          required
                          fullWidth
                          value={loginData.password}
                          onChange={handleChange}
                          name="password"
                          label="Password"
                          type="password"
                          id="password"
                          autoComplete="current-password"
                          error={!!error}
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

                      {/* User Type Select */}
                      <Grid item xs={12}>
                        <FormControl required fullWidth error={!!error}>
                          <InputLabel id="type_of_user_label">
                            I am a...
                          </InputLabel>
                          <Select
                            labelId="type_of_user_label"
                            id="type_of_user"
                            name="type_of_user"
                            value={loginData.type_of_user}
                            onChange={handleChange}
                            label="I am a..."
                            variant="outlined"
                            sx={{
                              borderRadius: 2,
                              "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: error ? "error.main" : "rgba(0,0,0,0.23)",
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
                            <MenuItem value="admin">
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Gradient sx={{ fontSize: 20, color: "success.main" }} />
                                Administrator
                              </Box>
                            </MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>

                      {/* Remember Me Checkbox */}
                      <Grid item xs={12}>
                        <FormControlLabel
                          control={
                            <Checkbox 
                              value="remember" 
                              color="primary"
                              sx={{
                                color: "primary.main",
                                "&.Mui-checked": {
                                  color: "primary.main",
                                },
                              }}
                            />
                          }
                          label="Remember me on this device"
                        />
                      </Grid>
                    </Grid>

                    {/* Submit Button */}
                    <Button
                      type="submit"
                      fullWidth
                      variant="contained"
                      disabled={loading}
                      sx={{
                        mt: 3,
                        mb: 2,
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
                      {loading ? "Signing In..." : "Sign In"}
                    </Button>

                    {/* Sign Up Link */}
                    <Grid container justifyContent="center">
                      <Grid item>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          Don't have an account?{" "}
                          <Link
                            href="/signup"
                            variant="body2"
                            sx={{
                              color: "primary.main",
                              fontWeight: "bold",
                              textDecoration: "none",
                              "&:hover": {
                                textDecoration: "underline",
                              },
                            }}
                          >
                            Sign up now
                          </Link>
                        </Typography>
                      </Grid>
                    </Grid>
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

        {/* Snackbar for Errors */}
        <Snackbar
          open={openSnackbar}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert 
            onClose={handleCloseSnackbar} 
            severity="error" 
            sx={{ 
              width: '100%',
              borderRadius: 2,
              boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
            }}
          >
            {error}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
};

export default Login;