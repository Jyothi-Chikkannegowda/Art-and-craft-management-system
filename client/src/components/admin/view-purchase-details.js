import React, { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "./Navbar";
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Avatar
} from "@mui/material";
import { Receipt, ImageNotSupported, ShoppingCart } from "@mui/icons-material";

const ViewPurchaseHistory = () => {
  const [purchaseHistory, setPurchaseHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPurchaseHistory = async () => {
      try {
        setLoading(true);
        const artistId = localStorage.getItem("artist_id");
        
        if (!artistId) {
          setError("User not logged in");
          setLoading(false);
          return;
        }

        console.log("Fetching purchase history for artist:", artistId);
        
        const response = await axios.get("http://localhost:5000/view-items");
        console.log("Full API response:", response.data);

        if (response.status === 200 && response.data.items) {
          // Debug: Log all items to see what we're working with
          console.log("All items from API:", response.data.items);
          
          // Filter items where artist_id matches the logged-in artist
          const artistSales = response.data.items.filter(
            (item) => {
              console.log("Comparing - Item artist_id:", item.artist_id, "Type:", typeof item.artist_id);
              console.log("With - My artist_id:", artistId, "Type:", typeof artistId);
              return String(item.artist_id) === String(artistId);
            }
          );

          console.log("Filtered artist sales:", artistSales);
          
          if (artistSales.length === 0) {
            setError("No sales history found for your artworks");
          } else {
            setPurchaseHistory(artistSales);
          }
        } else {
          setError("No purchase data available from server");
        }
      } catch (error) {
        console.error("Failed to fetch purchase history:", error);
        if (error.response) {
          console.error("Error response:", error.response.data);
          setError(`Server error: ${error.response.status} - ${error.response.data.message || 'Unknown error'}`);
        } else if (error.request) {
          setError("No response from server. Please check if the backend is running.");
        } else {
          setError("Failed to load purchase history. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPurchaseHistory();
  }, []);

  // Debug component to show raw data

  if (loading) {
    return (
      <div>
        <Navbar />
        <Container sx={{ mt: 4, textAlign: "center" }}>
          <CircularProgress />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Loading sales history...
          </Typography>
        </Container>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ mb: 4, textAlign: "center" }}>
          <Avatar sx={{ bgcolor: "primary.main", width: 60, height: 60, margin: "0 auto 16px" }}>
            <Receipt sx={{ fontSize: 30 }} />
          </Avatar>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: "bold" }}>
            Sales History
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Track sales and customer feedback for your artworks
          </Typography>
        </Box>



        {error && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {purchaseHistory.length > 0 ? (
          <TableContainer component={Paper} elevation={3}>
            <Table sx={{ minWidth: 650 }} aria-label="sales history table">
              <TableHead sx={{ backgroundColor: "primary.main" }}>
                <TableRow>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Artwork</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Buyer ID</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Caption</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Category</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Unit Price</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Quantity</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Total Price</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Rating</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Feedback</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {purchaseHistory.map((item, index) => (
                  <TableRow 
                    key={item.purchase_id || index}
                    sx={{ 
                      '&:last-child td, &:last-child th': { border: 0 },
                      '&:hover': { backgroundColor: 'action.hover' }
                    }}
                  >
                    <TableCell>
                      {item.image ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <img
                            src={`data:image/jpeg;base64,${item.image}`}
                            alt={item.caption || "Artwork"}
                            style={{ 
                              width: 60, 
                              height: 60, 
                              objectFit: "cover",
                              borderRadius: 8 
                            }}
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {item.caption || "Untitled"}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {item.description ? item.description.substring(0, 50) + "..." : "No description"}
                            </Typography>
                          </Box>
                        </Box>
                      ) : (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                          <Box
                            sx={{
                              width: 60,
                              height: 60,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              backgroundColor: "grey.100",
                              borderRadius: 2
                            }}
                          >
                            <ImageNotSupported color="disabled" />
                          </Box>
                          <Typography variant="body2" color="text.secondary">
                            No Image
                          </Typography>
                        </Box>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={item.user_id || "N/A"} 
                        color="primary" 
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {item.caption || "No caption"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={item.category || "N/A"} 
                        color="secondary" 
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        ${parseFloat(item.price || 0).toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={item.quantity || 1} 
                        color="primary"
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1" fontWeight="bold" color="success.main">
                        ${parseFloat(item.total_price || 0).toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {item.rating ? (
                        <Chip 
                          label={`${item.rating}/5`} 
                          color={
                            item.rating >= 4 ? "success" : 
                            item.rating >= 3 ? "warning" : "error"
                          }
                          size="small"
                        />
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Not rated
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          maxWidth: 200,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap"
                        }}
                        title={item.feedback}
                      >
                        {item.feedback || "No feedback provided"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          !error && (
            <Box sx={{ textAlign: "center", mt: 8, p: 4 }}>
              <ShoppingCart sx={{ fontSize: 64, color: "text.secondary", mb: 2 }} />
              <Typography variant="h5" gutterBottom color="text.secondary">
                No Sales Yet
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Your sales history will appear here once customers purchase your artworks.
              </Typography>
            </Box>
          )
        )}

        {purchaseHistory.length > 0 && (
          <Box sx={{ mt: 3, p: 2, backgroundColor: 'success.light', borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              Sales Summary
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="body1">Total Sales: {purchaseHistory.length}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="body1">
                  Total Revenue: $
                  {purchaseHistory.reduce((sum, item) => sum + parseFloat(item.total_price || 0), 0).toFixed(2)}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="body1">
                  Average Rating: 
                  {purchaseHistory.filter(item => item.rating).length > 0 
                    ? (purchaseHistory.reduce((sum, item) => sum + (item.rating || 0), 0) / 
                       purchaseHistory.filter(item => item.rating).length).toFixed(1) + "/5"
                    : "No ratings yet"
                  }
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="body1">
                  Items with Feedback: {purchaseHistory.filter(item => item.feedback).length}
                </Typography>
              </Grid>
            </Grid>
          </Box>
        )}
      </Container>
    </div>
  );
};

export default ViewPurchaseHistory;