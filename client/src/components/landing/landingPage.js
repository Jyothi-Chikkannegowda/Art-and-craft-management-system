import React from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  useTheme,
  useMediaQuery,
  alpha,
  Fade,
  Slide
} from "@mui/material";
import {
  Brush,
  CameraAlt,
  Architecture,
  DesignServices,
  Spa,
  ArrowForward,
  PlayArrow
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

// Import your images
import painting from "./painting.png";
import Photography from "./photography.png";
import sculpture from "./sculpture.png";
import graphic from "./graphicDesign.png";
import nail from "./nail.png";

const LandingPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const handleLogin = () => navigate("/login");
  const handleSignup = () => navigate("/signup");

  const artCategories = [
    {
      icon: <Brush sx={{ fontSize: 40 }} />,
      image: painting,
      title: "Painting",
      description: "Express your vision with brush strokes and colors"
    },
    {
      icon: <CameraAlt sx={{ fontSize: 40 }} />,
      image: Photography,
      title: "Photography",
      description: "Capture moments and tell stories through your lens"
    },
    {
      icon: <Architecture sx={{ fontSize: 40 }} />,
      image: sculpture,
      title: "Sculpture",
      description: "Shape materials into three-dimensional masterpieces"
    },
    {
      icon: <DesignServices sx={{ fontSize: 40 }} />,
      image: graphic,
      title: "Graphic Design",
      description: "Create visual concepts using digital tools"
    },
    {
      icon: <Spa sx={{ fontSize: 40 }} />,
      image: nail,
      title: "Nail Art",
      description: "Transform nails into miniature canvases of art"
    }
  ];

  return (
    <Box sx={{ minHeight: "100vh", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}>
      {/* Header */}
      <AppBar 
        position="fixed" 
        sx={{ 
          backgroundColor: alpha("#000", 0.1),
          backdropFilter: "blur(20px)",
          boxShadow: "none",
          borderBottom: `1px solid ${alpha("#fff", 0.1)}`
        }}
      >
        <Toolbar>
          <Container maxWidth="lg">
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Fade in timeout={1000}>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: "bold",
                    background: "linear-gradient(45deg, #fff, #e0f7fa)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    color: "transparent",
                    textShadow: "0 2px 10px rgba(255,255,255,0.3)"
                  }}
                >
                  Artistic Creations
                </Typography>
              </Fade>
              
              <Box sx={{ display: "flex", gap: 2 }}>
                <Button
                  variant="outlined"
                  onClick={handleLogin}
                  sx={{
                    color: "white",
                    borderColor: "white",
                    borderRadius: "25px",
                    px: 3,
                    "&:hover": {
                      backgroundColor: alpha("#fff", 0.1),
                      borderColor: "white",
                      transform: "translateY(-2px)",
                      boxShadow: "0 8px 25px rgba(255,255,255,0.2)"
                    },
                    transition: "all 0.3s ease"
                  }}
                >
                  Login
                </Button>
                <Button
                  variant="contained"
                  onClick={handleSignup}
                  endIcon={<ArrowForward />}
                  sx={{
                    backgroundColor: "#ff6b6b",
                    borderRadius: "25px",
                    px: 3,
                    "&:hover": {
                      backgroundColor: "#ff5252",
                      transform: "translateY(-2px)",
                      boxShadow: "0 8px 25px rgba(255,107,107,0.4)"
                    },
                    transition: "all 0.3s ease"
                  }}
                >
                  Get Started
                </Button>
              </Box>
            </Box>
          </Container>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Box sx={{ pt: 12 }}>
        {/* Hero Section */}
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", py: 15, color: "white" }}>
            <Fade in timeout={1500}>
              <Typography
                variant="h1"
                sx={{
                  fontWeight: "bold",
                  fontSize: { xs: "2.5rem", md: "4rem" },
                  mb: 3,
                  textShadow: "0 4px 20px rgba(0,0,0,0.3)",
                  background: "linear-gradient(45deg, #fff, #e0f7fa)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  color: "transparent"
                }}
              >
                Unleash Your
                <Box
                  component="span"
                  sx={{
                    background: "linear-gradient(45deg, #ff6b6b, #ffa726)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    color: "transparent",
                    display: "block"
                  }}
                >
                  Creative Spirit
                </Box>
              </Typography>
            </Fade>

            <Fade in timeout={2000}>
              <Typography
                variant="h5"
                sx={{
                  mb: 4,
                  opacity: 0.9,
                  maxWidth: "600px",
                  margin: "0 auto",
                  fontWeight: 300
                }}
              >
                Join a vibrant community of artists and creators. Showcase your work, 
                connect with art lovers, and turn your passion into recognition.
              </Typography>
            </Fade>

            <Fade in timeout={2500}>
              <Box sx={{ display: "flex", gap: 3, justifyContent: "center", flexWrap: "wrap" }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleSignup}
                  endIcon={<PlayArrow />}
                  sx={{
                    backgroundColor: "#4ecdc4",
                    borderRadius: "30px",
                    px: 4,
                    py: 1.5,
                    fontSize: "1.1rem",
                    "&:hover": {
                      backgroundColor: "#26a69a",
                      transform: "translateY(-3px)",
                      boxShadow: "0 12px 30px rgba(78,205,196,0.4)"
                    },
                    transition: "all 0.3s ease"
                  }}
                >
                  Start Creating
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={handleLogin}
                  sx={{
                    color: "white",
                    borderColor: "white",
                    borderRadius: "30px",
                    px: 4,
                    py: 1.5,
                    fontSize: "1.1rem",
                    "&:hover": {
                      backgroundColor: alpha("#fff", 0.1),
                      borderColor: "white",
                      transform: "translateY(-3px)"
                    },
                    transition: "all 0.3s ease"
                  }}
                >
                  Explore Gallery
                </Button>
              </Box>
            </Fade>
          </Box>

          {/* Categories Section */}
          <Box sx={{ py: 10 }}>
            <Fade in timeout={1000}>
              <Typography
                variant="h2"
                sx={{
                  textAlign: "center",
                  color: "white",
                  mb: 6,
                  fontWeight: "bold",
                  fontSize: { xs: "2rem", md: "3rem" }
                }}
              >
                Explore Art Forms
              </Typography>
            </Fade>

            <Grid container spacing={4}>
              {artCategories.map((category, index) => (
                <Grid item xs={12} sm={6} md={4} lg={2.4} key={category.title}>
                  <Slide in timeout={800 + index * 200} direction="up">
                    <Card
                      sx={{
                        background: "linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))",
                        backdropFilter: "blur(10px)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "20px",
                        color: "white",
                        textAlign: "center",
                        p: 3,
                        height: "100%",
                        transition: "all 0.3s ease",
                        cursor: "pointer",
                        "&:hover": {
                          transform: "translateY(-10px) scale(1.02)",
                          boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
                          background: "linear-gradient(135deg, rgba(255,255,255,0.15), rgba(255,255,255,0.1))"
                        }
                      }}
                    >
                      <CardContent>
                        <Box
                          sx={{
                            width: 80,
                            height: 80,
                            margin: "0 auto 16px",
                            borderRadius: "50%",
                            background: "linear-gradient(45deg, #ff6b6b, #4ecdc4)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "white"
                          }}
                        >
                          {category.icon}
                        </Box>
                        
                        <Box
                          component="img"
                          src={category.image}
                          alt={category.title}
                          sx={{
                            width: 60,
                            height: 60,
                            objectFit: "contain",
                            mb: 2,
                            filter: "brightness(0) invert(1)"
                          }}
                        />
                        
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: "bold",
                            mb: 1,
                            fontSize: "1.1rem"
                          }}
                        >
                          {category.title}
                        </Typography>
                        
                        <Typography
                          variant="body2"
                          sx={{
                            opacity: 0.8,
                            fontSize: "0.85rem",
                            lineHeight: 1.4
                          }}
                        >
                          {category.description}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Slide>
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* Features Section */}
          <Box sx={{ py: 15, color: "white" }}>
            <Grid container spacing={6} alignItems="center">
              <Grid item xs={12} md={6}>
                <Fade in timeout={1000}>
                  <Typography
                    variant="h2"
                    sx={{
                      fontWeight: "bold",
                      mb: 3,
                      fontSize: { xs: "2rem", md: "3rem" }
                    }}
                  >
                    Why Choose
                    <Box
                      component="span"
                      sx={{
                        background: "linear-gradient(45deg, #ff6b6b, #4ecdc4)",
                        backgroundClip: "text",
                        WebkitBackgroundClip: "text",
                        color: "transparent",
                        display: "block"
                      }}
                    >
                      Artistic Creations?
                    </Box>
                  </Typography>
                </Fade>
                
                <Fade in timeout={1500}>
                  <Box sx={{ mb: 4 }}>
                    {[
                      "Showcase your artwork to a global audience",
                      "Connect with fellow artists and art enthusiasts",
                      "Sell your creations directly to buyers",
                      "Receive constructive feedback from the community",
                      "Participate in exclusive art challenges and events"
                    ].map((feature, index) => (
                      <Box key={index} sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: "linear-gradient(45deg, #ff6b6b, #4ecdc4)",
                            mr: 2
                          }}
                        />
                        <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 400 }}>
                          {feature}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Fade>

                <Fade in timeout={2000}>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={handleSignup}
                    endIcon={<ArrowForward />}
                    sx={{
                      background: "linear-gradient(45deg, #ff6b6b, #4ecdc4)",
                      borderRadius: "25px",
                      px: 4,
                      py: 1.5,
                      fontSize: "1.1rem",
                      "&:hover": {
                        transform: "translateY(-3px)",
                        boxShadow: "0 12px 30px rgba(255,107,107,0.4)"
                      },
                      transition: "all 0.3s ease"
                    }}
                  >
                    Join Now
                  </Button>
                </Fade>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Fade in timeout={2500}>
                  <Box
                    sx={{
                      background: "linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))",
                      backdropFilter: "blur(20px)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "30px",
                      p: 4,
                      textAlign: "center"
                    }}
                  >
                    <Typography variant="h4" sx={{ mb: 3, fontWeight: "bold" }}>
                      Ready to Begin Your Artistic Journey?
                    </Typography>
                    <Typography variant="h6" sx={{ mb: 4, opacity: 0.8, fontWeight: 300 }}>
                      Join thousands of artists who are already sharing their passion with the world.
                    </Typography>
                    <Button
                      variant="outlined"
                      size="large"
                      onClick={handleSignup}
                      sx={{
                        color: "white",
                        borderColor: "white",
                        borderRadius: "25px",
                        px: 4,
                        py: 1.5,
                        fontSize: "1.1rem",
                        "&:hover": {
                          backgroundColor: alpha("#fff", 0.1),
                          borderColor: "white",
                          transform: "translateY(-2px)"
                        },
                        transition: "all 0.3s ease"
                      }}
                    >
                      Create Account
                    </Button>
                  </Box>
                </Fade>
              </Grid>
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* Footer */}
      <Box
        sx={{
          backgroundColor: alpha("#000", 0.2),
          backdropFilter: "blur(20px)",
          borderTop: `1px solid ${alpha("#fff", 0.1)}`,
          py: 4,
          color: "white"
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center" }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
              Artistic Creations
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>
              © 2025 Artistic Creations. All rights reserved. | Unleashing creativity worldwide
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;