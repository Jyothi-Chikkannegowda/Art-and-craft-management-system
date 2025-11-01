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
  Chip
} from "@mui/material";
import { Receipt, ImageNotSupported } from "@mui/icons-material";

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
          // Filter items where user_id matches artistId
          // Note: artistId is a string, so no need to parse as integer
          const userPurchases = response.data.items.filter(
            (item) => item.user_id === artistId
          );

          console.log("Filtered purchases:", userPurchases);
          
          if (userPurchases.length === 0) {
            setError("No purchase history found");
          }
          
          setPurchaseHistory(userPurchases);
        } else {
          setError("No purchase data available");
        }
      } catch (error) {
        console.error("Failed to fetch purchase history:", error);
        setError("Failed to load purchase history. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchPurchaseHistory();
  }, []);

  if (loading) {
    return (
      <div>
        <Navbar />
        <Container sx={{ mt: 4, textAlign: "center" }}>
          <CircularProgress />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Loading purchase history...
          </Typography>
        </Container>
      </div>
    );
  }

  if (error && purchaseHistory.length === 0) {
    return (
      <div>
        <Navbar />
        <Container sx={{ mt: 4 }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
          <Box sx={{ textAlign: "center", mt: 4 }}>
            <Receipt sx={{ fontSize: 64, color: "text.secondary" }} />
            <Typography variant="h6" color="text.secondary">
              No purchase history available
            </Typography>
          </Box>
        </Container>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography 
            variant="h4" 
            component="h1" 
            gutterBottom 
            align="center"
            sx={{ 
              fontWeight: "bold",
              color: "primary.main"
            }}
          >
            Purchase History
          </Typography>
          <Typography 
            variant="subtitle1" 
            align="center" 
            color="text.secondary"
          >
            Your art purchase records and details
          </Typography>
        </Box>

        {error && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TableContainer component={Paper} elevation={3}>
          <Table sx={{ minWidth: 650 }} aria-label="purchase history table">
            <TableHead sx={{ backgroundColor: "primary.main" }}>
              <TableRow>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  Artwork
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  Category
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  Unit Price
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  Quantity
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  Total Price
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  Rating
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                  Feedback
                </TableCell>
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
                      <img
                        src={`data:image/jpeg;base64,${item.image}`}
                        alt={item.caption || "Artwork"}
                        style={{ 
                          width: 80, 
                          height: 80, 
                          objectFit: "cover",
                          borderRadius: 8 
                        }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : (
                      <Box
                        sx={{
                          width: 80,
                          height: 80,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: "grey.100",
                          borderRadius: 2
                        }}
                      >
                        <ImageNotSupported color="disabled" />
                      </Box>
                    )}
                    <Box 
                      sx={{ 
                        display: item.image ? 'none' : 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 80,
                        height: 80,
                        backgroundColor: 'grey.100',
                        borderRadius: 2
                      }}
                    >
                      <ImageNotSupported color="disabled" />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={item.category || "N/A"} 
                      color="primary" 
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
                      label={item.quantity || 0} 
                      color="secondary"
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
                    >
                      {item.feedback || "No feedback"}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {purchaseHistory.length === 0 && !error && (
          <Box sx={{ textAlign: "center", mt: 4, p: 4 }}>
            <Receipt sx={{ fontSize: 64, color: "text.secondary", mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No purchases found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your purchase history will appear here once you make a purchase.
            </Typography>
          </Box>
        )}

        <Box sx={{ mt: 2, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            Total Purchases: {purchaseHistory.length}
          </Typography>
        </Box>
      </Container>
    </div>
  );
};

export default ViewPurchaseHistory;