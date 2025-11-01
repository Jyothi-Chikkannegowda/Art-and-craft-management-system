// ArtDetailsPage.js
import React, { useState, useEffect } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Button,
  Typography,
  Card,
  CardContent,
  CardActions,
  CardMedia,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  FormControlLabel,
  Checkbox,
  Snackbar,
  Alert,
  CircularProgress,
  Box,
  Grid,
  Container,
} from "@mui/material";
import Navbar from "./Navbar";
import { Edit, Delete } from "@mui/icons-material";

const styles = {
  root: {
    minHeight: "100vh",
    backgroundColor: "#f5f5f5",
  },
  container: {
    pt: 4,
    pb: 4,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    mb: 4,
    flexWrap: "wrap",
    gap: 2,
  },
  title: {
    fontWeight: "bold",
    color: "#2c3e50",
    margin: 0,
  },
  addButton: {
    backgroundColor: "#3498db",
    "&:hover": {
      backgroundColor: "#2980b9",
    },
    borderRadius: "25px",
    padding: "10px 24px",
    fontWeight: "bold",
  },
  artsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: 3,
    mt: 3,
  },
  artCard: {
    borderRadius: "16px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
    transition: "all 0.3s ease-in-out",
    border: "1px solid #e0e0e0",
    "&:hover": {
      transform: "translateY(-8px)",
      boxShadow: "0 16px 48px rgba(0,0,0,0.15)",
    },
  },
  media: {
    height: 240,
    backgroundSize: "contain",
    backgroundColor: "#f8f9fa",
  },
  cardContent: {
    p: 2.5,
  },
  cardTitle: {
    fontWeight: "bold",
    fontSize: "1.3rem",
    color: "#2c3e50",
    mb: 1.5,
  },
  cardText: {
    mb: 1,
    color: "#5d6d7e",
    fontSize: "0.95rem",
    lineHeight: 1.5,
  },
  cardLabel: {
    fontWeight: "bold",
    color: "#34495e",
  },
  cardActions: {
    p: 2,
    justifyContent: "space-between",
    borderTop: "1px solid #ecf0f1",
  },
  updateButton: {
    color: "#27ae60",
    borderColor: "#27ae60",
    "&:hover": {
      backgroundColor: "rgba(39, 174, 96, 0.1)",
      borderColor: "#219a52",
    },
    borderRadius: "20px",
    textTransform: "none",
    fontWeight: "bold",
  },
  deleteButton: {
    color: "#e74c3c",
    borderColor: "#e74c3c",
    "&:hover": {
      backgroundColor: "rgba(231, 76, 60, 0.1)",
      borderColor: "#c0392b",
    },
    borderRadius: "20px",
    textTransform: "none",
    fontWeight: "bold",
  },
  featuredBadge: {
    backgroundColor: "#f39c12",
    color: "white",
    padding: "4px 12px",
    borderRadius: "12px",
    fontSize: "0.75rem",
    fontWeight: "bold",
    display: "inline-block",
    ml: 1,
  },
  emptyState: {
    textAlign: "center",
    p: 8,
    color: "#7f8c8d",
  },
  dialogTitle: {
    backgroundColor: "#3498db",
    color: "white",
    fontWeight: "bold",
  },
  formField: {
    mb: 2,
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
    },
  },
};

const ArtDetailsPage = () => {
  const [arts, setArts] = useState([]);
  const [selectedArt, setSelectedArt] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formValues, setFormValues] = useState({
    category: "",
    description: "",
    items_used: "",
    price: "",
    caption: "",
    featured: false,
    availability: "",
  });

  useEffect(() => {
    fetchArts();
  }, []);

  const fetchArts = async () => {
    try {
      setLoading(true);
      const artistId = localStorage.getItem("artist_id");
      const token = localStorage.getItem("token");

      if (!artistId) throw new Error("Please log in to view your arts");

      const response = await fetch("http://localhost:5000/arts", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Failed to fetch arts");

      const artsData = await response.json();
      const filteredArts = artsData.filter(
        (art) => String(art.artist_id) === artistId
      );

      const transformedArts = filteredArts.map((art) => ({
        id: art.id,
        artist_id: art.artist_id,
        category: art.category,
        description: art.description,
        items_used: art.items_used,
        price: art.price,
        caption: art.caption,
        featured: art.featured,
        availability: art.availability,
        image_data: art.image_data
          ? `data:image/png;base64,${art.image_data}`
          : null,
      }));

      setArts(transformedArts);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setDeleteLoading(id);
      const token = localStorage.getItem("token");
      if (!token) return setError("Please log in again");

      const response = await fetch(`http://localhost:5000/delete/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error("Failed to delete art");

      setArts(arts.filter((art) => art.id !== id));
      setSuccess("Art deleted successfully");
    } catch (error) {
      setError(error.message);
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleUpdateClick = (art) => {
    setSelectedArt(art);
    setFormValues({
      category: art.category || "",
      description: art.description || "",
      items_used: art.items_used || "",
      price: art.price || "",
      caption: art.caption || "",
      featured: art.featured || false,
      availability: art.availability || "",
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedArt(null);
    setError("");
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormValues({
      ...formValues,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleUpdate = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Please log in again");

      if (!formValues.category || !formValues.availability)
        throw new Error("Category and Availability are required");

      const response = await fetch(
        `http://localhost:5000/arts/${selectedArt.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(formValues),
        }
      );

      if (!response.ok) throw new Error("Failed to update art");

      setArts(
        arts.map((art) =>
          art.id === selectedArt.id ? { ...art, ...formValues } : art
        )
      );
      setSuccess("Art updated successfully");
      handleCloseDialog();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setError("");
    setSuccess("");
  };

  return (
    <Box sx={styles.root}>
      <Navbar />
      <Container maxWidth="lg" sx={styles.container}>
        {/* Header */}
        <Box sx={styles.header}>
          <Typography variant="h4" sx={styles.title}>
            My Art Collection
            <Typography variant="subtitle1" color="textSecondary">
              Manage and update your artistic creations
            </Typography>
          </Typography>
          <Button
            variant="contained"
            component={RouterLink}
            to="/add-art-details"
            sx={styles.addButton}
            startIcon={<Edit />}
          >
            Add New Art
          </Button>
        </Box>

        {/* Loading */}
        {loading && arts.length === 0 && (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <CircularProgress size={60} />
          </Box>
        )}

        {/* Arts */}
        {arts.length > 0 && (
          <Box sx={styles.artsGrid}>
            {arts.map((art) => (
              <Card key={art.id} sx={styles.artCard}>
                {art.image_data && (
                  <CardMedia sx={styles.media} image={art.image_data} title={art.caption} />
                )}
                <CardContent sx={styles.cardContent}>
                  <Typography variant="h6" sx={styles.cardTitle}>
                    {art.category}
                    {art.featured && (
                      <Box component="span" sx={styles.featuredBadge}>
                        Featured
                      </Box>
                    )}
                  </Typography>

                  <Typography variant="body2" sx={styles.cardText}>
                    <Box component="span" sx={styles.cardLabel}>Description:</Box> {art.description || "No description"}
                  </Typography>

                  <Typography variant="body2" sx={styles.cardText}>
                    <Box component="span" sx={styles.cardLabel}>Items Used:</Box> {art.items_used || "Not specified"}
                  </Typography>

                  <Typography variant="body2" sx={styles.cardText}>
                    <Box component="span" sx={styles.cardLabel}>Price:</Box> ${art.price || "0"}
                  </Typography>

                  <Typography variant="body2" sx={styles.cardText}>
                    <Box component="span" sx={styles.cardLabel}>Caption:</Box> {art.caption || "No caption"}
                  </Typography>

                  <Typography variant="body2" sx={styles.cardText}>
                    <Box component="span" sx={styles.cardLabel}>Availability:</Box>
                    <Box
                      component="span"
                      sx={{
                        color:
                          art.availability === "available"
                            ? "#27ae60"
                            : art.availability === "sold"
                            ? "#e74c3c"
                            : "#f39c12",
                        fontWeight: "bold",
                        ml: 1,
                      }}
                    >
                      {art.availability || "Unknown"}
                    </Box>
                  </Typography>
                </CardContent>

                <CardActions sx={styles.cardActions}>
                  <Button
                    size="small"
                    variant="outlined"
                    sx={styles.updateButton}
                    onClick={() => handleUpdateClick(art)}
                    disabled={loading}
                    startIcon={<Edit />}
                  >
                    Update
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    sx={styles.deleteButton}
                    onClick={() => handleDelete(art.id)}
                    disabled={deleteLoading === art.id}
                    startIcon={deleteLoading === art.id ? <CircularProgress size={16} /> : <Delete />}
                  >
                    {deleteLoading === art.id ? "Deleting..." : "Delete"}
                  </Button>
                </CardActions>
              </Card>
            ))}
          </Box>
        )}

        {/* Empty */}
        {arts.length === 0 && !loading && (
          <Box sx={styles.emptyState}>
            <Typography variant="h5" gutterBottom>
              No Arts Found
            </Typography>
            <Typography variant="body1" color="textSecondary" paragraph>
              You haven't added any arts yet. Start creating your artistic collection!
            </Typography>
            <Button
              variant="contained"
              component={RouterLink}
              to="/add-art-details"
              sx={styles.addButton}
              startIcon={<Edit />}
            >
              Create Your First Art
            </Button>
          </Box>
        )}
      </Container>

      {/* Update Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle sx={styles.dialogTitle}>Update Artwork</DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Grid container spacing={3} sx={{mt: 4}}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Category"
                name="category"
                value={formValues.category}
                onChange={handleChange}
                fullWidth
                required
                disabled={loading}
                sx={styles.formField}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Price"
                name="price"
                value={formValues.price}
                onChange={handleChange}
                fullWidth
                type="number"
                disabled={loading}
                sx={styles.formField}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Caption"
                name="caption"
                value={formValues.caption}
                onChange={handleChange}
                fullWidth
                multiline
                rows={2}
                disabled={loading}
                sx={styles.formField}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Description"
                name="description"
                value={formValues.description}
                onChange={handleChange}
                fullWidth
                multiline
                rows={3}
                disabled={loading}
                sx={styles.formField}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Items Used"
                name="items_used"
                value={formValues.items_used}
                onChange={handleChange}
                fullWidth
                multiline
                rows={2}
                disabled={loading}
                sx={styles.formField}
                placeholder="List the materials and tools used..."
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Availability"
                name="availability"
                value={formValues.availability}
                onChange={handleChange}
                fullWidth
                required
                disabled={loading}
                sx={styles.formField}
                select
                SelectProps={{
                  native: true,
                }}
              >
                <option value=""></option>
                <option value="available">Available</option>
                <option value="sold">Sold</option>
                <option value="reserved">Reserved</option>
                <option value="out-of-stock">Out of Stock</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Checkbox
                    name="featured"
                    checked={formValues.featured}
                    onChange={handleChange}
                    disabled={loading}
                    color="primary"
                  />
                }
                label="Featured Artwork"
                sx={styles.formField}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleCloseDialog} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleUpdate}
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : null}
            sx={{
              borderRadius: "20px",
              px: 3,
              backgroundColor: "#3498db",
              "&:hover": { backgroundColor: "#2980b9" },
            }}
          >
            {loading ? "Updating..." : "Update Artwork"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={!!error || !!success}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={error ? "error" : "success"}
          sx={{ width: "100%", borderRadius: "12px" }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ArtDetailsPage;
