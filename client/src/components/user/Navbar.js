import React from "react";
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Box,
  IconButton,
  Menu,
  MenuItem,
  useMediaQuery,
  useTheme
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import MenuIcon from "@mui/icons-material/Menu";

const Navbar = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("artist_id");
    localStorage.removeItem("type_of_user");
    navigate("/login");
  };

  const handleTitleClick = () => {
    navigate("/user-home");
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMenuClick = (path) => {
    navigate(path);
    handleMenuClose();
  };

  return (
    <AppBar position="static" sx={{ backgroundColor: "#004080" }}>
      <Toolbar>
        <Typography 
          variant="h6" 
          sx={{ 
            flexGrow: { xs: 1, md: 0 },
            fontWeight: "bold",
            cursor: "pointer",
            mr: { md: 4 }
          }}
          onClick={handleTitleClick}
        >
          Artistic Creation Management
        </Typography>
        
        {/* Desktop Menu */}
        <Box sx={{ 
          display: { xs: "none", md: "flex" }, 
          alignItems: "center", 
          flexGrow: 1,
          gap: 1 
        }}>
          <Button
            component={RouterLink}
            to="/user-home"
            sx={{ 
              color: "#fff", 
              textTransform: "none",
              '&:hover': {
                backgroundColor: "rgba(255, 255, 255, 0.1)"
              }
            }}
          >
            Home
          </Button>
          <Button
            component={RouterLink}
            to="/view-user-profile"
            sx={{ 
              color: "#fff", 
              textTransform: "none",
              '&:hover': {
                backgroundColor: "rgba(255, 255, 255, 0.1)"
              }
            }}
          >
            View Profile
          </Button>
          <Button
            component={RouterLink}
            to="/view-purchase-history"
            sx={{ 
              color: "#fff", 
              textTransform: "none",
              '&:hover': {
                backgroundColor: "rgba(255, 255, 255, 0.1)"
              }
            }}
          >
            Purchase History
          </Button>
          <Button
            component={RouterLink}
            to="/contact-us"
            sx={{ 
              color: "#fff", 
              textTransform: "none",
              '&:hover': {
                backgroundColor: "rgba(255, 255, 255, 0.1)"
              }
            }}
          >
            Contact Us
          </Button>
        </Box>

        {/* Mobile Menu */}
        <Box sx={{ 
          display: { xs: "flex", md: "none" }, 
          alignItems: "center",
          flexGrow: 1,
          justifyContent: "flex-end"
        }}>
          <IconButton
            color="inherit"
            onClick={handleMenuOpen}
            sx={{ 
              color: "#fff",
              '&:hover': {
                backgroundColor: "rgba(255, 255, 255, 0.1)"
              }
            }}
          >
            <MenuIcon />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            PaperProps={{
              sx: {
                backgroundColor: "#004080",
                color: "#fff"
              }
            }}
          >
            <MenuItem onClick={() => handleMenuClick("/user-home")}>
              Home
            </MenuItem>
            <MenuItem onClick={() => handleMenuClick("/view-user-profile")}>
              View Profile
            </MenuItem>
            <MenuItem onClick={() => handleMenuClick("/view-purchase-history")}>
              Purchase History
            </MenuItem>
            <MenuItem onClick={() => handleMenuClick("/contact-us")}>
              Contact Us
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              Logout
            </MenuItem>
          </Menu>
        </Box>

        {/* Logout Button - Desktop */}
        <Box sx={{ display: { xs: "none", md: "block" } }}>
          <Button 
            onClick={handleLogout}
            sx={{ 
              color: "#fff", 
              textTransform: "none",
              '&:hover': {
                backgroundColor: "rgba(255, 255, 255, 0.1)"
              }
            }}
          >
            Logout
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;