import React, { useState } from "react";
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Alert,
  CircularProgress,
  Paper
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { CloudUpload, ArrowBack } from "@mui/icons-material";
import Navbar from "./Navbar";

const AddArtDetails = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    category: "",
    description: "",
    items_used: "",
    price: "",
    caption: "",
    featured: false,
    availability: "available",
    image: null
  });

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    if (type === 'file') {
      setFormData(prev => ({
        ...prev,
        image: files[0]
      }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear errors when user starts typing
    if (error) setError("");
  };

  const validateForm = () => {
    if (!formData.category.trim()) {
      setError("Category is required");
      return false;
    }
    if (!formData.caption.trim()) {
      setError("Caption is required");
      return false;
    }
    if (!formData.availability) {
      setError("Availability is required");
      return false;
    }
    if (!formData.image) {
      setError("Please select an image");
      return false;
    }
    // Validate image type
    const validImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validImageTypes.includes(formData.image.type)) {
      setError("Please select a valid image file (JPEG, PNG, GIF, WEBP)");
      return false;
    }
    // Validate image size (5MB max)
    if (formData.image.size > 5 * 1024 * 1024) {
      setError("Image size should be less than 5MB");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setError("");

    try {
      const artistId = localStorage.getItem("artist_id");
      const token = localStorage.getItem("token");

      if (!artistId || !token) {
        throw new Error("Please log in to add art");
      }

      const submitData = new FormData();
      submitData.append('artist_id', artistId);
      submitData.append('category', formData.category);
      submitData.append('description', formData.description);
      submitData.append('items_used', formData.items_used);
      submitData.append('price', formData.price);
      submitData.append('caption', formData.caption);
      submitData.append('featured', formData.featured);
      submitData.append('availability', formData.availability);
      submitData.append('image', formData.image);

      const response = await fetch('http://localhost:5000/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: submitData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to upload art: ${response.status}`);
      }

      const result = await response.json();
      setSuccess("Art uploaded successfully! Redirecting...");
      
      // Redirect to art details page after 2 seconds
      setTimeout(() => {
        navigate('/art-details');
      }, 2000);

    } catch (error) {
      console.error('Upload error:', error);
      setError(error.message || "Failed to upload art. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      category: "",
      description: "",
      items_used: "",
      price: "",
      caption: "",
      featured: false,
      availability: "available",
      image: null
    });
    setError("");
    setSuccess("");
  };

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#f5f5f5" }}>
      <Navbar />
      <Container maxWidth="md" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4, textAlign: "center" }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/art-details')}
            sx={{ mb: 2 }}
          >
            Back to My Arts
          </Button>
          <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: "bold", color: "#2c3e50" }}>
            Add New Artwork
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Share your creative masterpiece with the world
          </Typography>
        </Box>

        {/* Form */}
        <Card component={Paper} elevation={4} sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 4 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}
            
            {success && (
              <Alert severity="success" sx={{ mb: 3 }}>
                {success}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                {/* Image Upload */}
                <Grid item xs={12}>
                  <Box
                    sx={{
                      border: '2px dashed',
                      borderColor: formData.image ? 'success.main' : 'grey.300',
                      borderRadius: 2,
                      p: 3,
                      textAlign: 'center',
                      backgroundColor: formData.image ? 'success.light' : 'grey.50',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <input
                      accept="image/*"
                      style={{ display: 'none' }}
                      id="art-image-upload"
                      type="file"
                      onChange={handleChange}
                    />
                    <label htmlFor="art-image-upload">
                      <Button
                        component="span"
                        variant="outlined"
                        startIcon={<CloudUpload />}
                        disabled={loading}
                        sx={{ mb: 2 }}
                      >
                        {formData.image ? 'Change Image' : 'Upload Artwork Image'}
                      </Button>
                    </label>
                    {formData.image && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" color="success.main" fontWeight="bold">
                          Selected: {formData.image.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Size: {(formData.image.size / 1024 / 1024).toFixed(2)} MB
                        </Typography>
                      </Box>
                    )}
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Supported formats: JPEG, PNG, GIF, WEBP (Max 5MB)
                    </Typography>
                  </Box>
                </Grid>

                {/* Category */}
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Category</InputLabel>
                    <Select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      label="Category"
                      disabled={loading}
                    >
                      <MenuItem value="painting">Painting</MenuItem>
                      <MenuItem value="drawing">Drawing</MenuItem>
                      <MenuItem value="sculpture">Sculpture</MenuItem>
                      <MenuItem value="photography">Photography</MenuItem>
                      <MenuItem value="digital">Digital Art</MenuItem>
                      <MenuItem value="mixed-media">Mixed Media</MenuItem>
                      <MenuItem value="other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Availability */}
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Availability</InputLabel>
                    <Select
                      name="availability"
                      value={formData.availability}
                      onChange={handleChange}
                      label="Availability"
                      disabled={loading}
                    >
                      <MenuItem value="available">Available</MenuItem>
                      <MenuItem value="sold">Sold</MenuItem>
                      <MenuItem value="reserved">Reserved</MenuItem>
                      <MenuItem value="out-of-stock">Out of Stock</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Caption */}
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    label="Artwork Title/Caption"
                    name="caption"
                    value={formData.caption}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="Give your artwork a compelling title..."
                  />
                </Grid>

                {/* Description */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    multiline
                    rows={3}
                    disabled={loading}
                    placeholder="Describe your artwork, inspiration, technique used..."
                  />
                </Grid>

                {/* Items Used */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Materials & Tools Used"
                    name="items_used"
                    value={formData.items_used}
                    onChange={handleChange}
                    multiline
                    rows={2}
                    disabled={loading}
                    placeholder="List the materials, tools, and techniques used in creating this artwork..."
                  />
                </Grid>

                {/* Price */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Price ($)"
                    name="price"
                    type="number"
                    value={formData.price}
                    onChange={handleChange}
                    disabled={loading}
                    inputProps={{ min: 0, step: 0.01 }}
                    placeholder="0.00"
                  />
                </Grid>

                {/* Featured Checkbox */}
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        name="featured"
                        checked={formData.featured}
                        onChange={handleChange}
                        disabled={loading}
                        color="primary"
                      />
                    }
                    label="Feature this artwork"
                    sx={{ mt: 1 }}
                  />
                </Grid>

                {/* Action Buttons */}
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                    <Button
                      type="button"
                      variant="outlined"
                      onClick={handleReset}
                      disabled={loading}
                      sx={{ minWidth: 120 }}
                    >
                      Clear Form
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={loading}
                      startIcon={loading ? <CircularProgress size={20} /> : null}
                      sx={{ 
                        minWidth: 120,
                        backgroundColor: '#3498db',
                        '&:hover': { backgroundColor: '#2980b9' }
                      }}
                    >
                      {loading ? 'Uploading...' : 'Upload Artwork'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>

        {/* Help Text */}
        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Make sure to provide clear, high-quality images and detailed descriptions to attract potential buyers.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default AddArtDetails;