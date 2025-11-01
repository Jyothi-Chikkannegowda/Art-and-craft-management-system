import React, { useState, useEffect } from "react";
import { Snackbar } from "@mui/material";
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  CardActions,
  IconButton,
  Grid,
  Container,
  TextField,
  Box,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  Divider,
} from "@mui/material";
import {
  Favorite,
  Share,
  ShoppingCart,
  Comment,
} from "@mui/icons-material";
import axios from "axios";
import { makeStyles } from "@mui/styles";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { useNavigate } from "react-router-dom";

const useStyles = makeStyles((theme) => ({
  root: {
    backgroundColor: "#A0DEFF",
    padding: "20px 0",
  },
  card: {
    maxWidth: 345,
    margin: "auto",
    borderRadius: 15,
    boxShadow: "0 6px 12px rgba(0, 0, 0, 0.1)",
    background: "#FF70AB",
    transition: "transform 0.3s ease-in-out",
    "&:hover": {
      transform: "scale(1.05)",
    },
  },
  media: {
    height: 300,
    cursor: "pointer",
  },
  cardContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    backgroundColor: "#FF70AB",
    padding: "16px",
    borderRadius: "0 0 15px 15px",
  },
  caption: {
    fontStyle: "italic",
    color: "#fff",
    fontWeight: "bold",
    fontSize: "1.2rem",
  },
  commentBox: {
    width: "100%",
  },
  cardActions: {
    justifyContent: "space-around",
    backgroundColor: "#FF70AB",
    borderRadius: "0 0 15px 15px",
  },
  commentSection: {
    marginTop: 8,
  },
  priceButton: {
    color: "#fff",
    background: "#4caf50",
    "&:hover": {
      background: "#388e3c",
    },
  },
  commentsList: {
    maxHeight: '200px',
    overflowY: 'auto',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
    padding: '8px',
    marginTop: '10px',
  },
  commentItem: {
    padding: '8px 0',
  },
  commentUser: {
    fontWeight: 'bold',
    fontSize: '0.9rem',
  },
  commentText: {
    fontSize: '0.9rem',
    marginTop: '4px',
  },
}));

const UserHomePage = () => {
  const classes = useStyles();
  const navigate = useNavigate();
  const [arts, setArts] = useState([]);
  const [selectedArt, setSelectedArt] = useState(null);
  const [commentOpen, setCommentOpen] = useState({});
  const [commentText, setCommentText] = useState({});
  const [likes, setLikes] = useState({});
  const [likeCounts, setLikeCounts] = useState({});
  const [selectedCategory, setSelectedCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [copySuccess, setCopySuccess] = useState(false);
  const [comments, setComments] = useState({}); // Store comments by art ID

  useEffect(() => {
    const fetchArtsAndLikes = async () => {
      try {
        const response = await axios.get("http://localhost:5000/arts");
        if (response.status === 200) {
          const availableArts = response.data.filter(
            (art) => art.availability !== "out-of-stock"
          );
          const transformedArts = availableArts.map((art) => ({
            id: art.id,
            artist_id: art.artist_id,
            category: art.category,
            description: art.description,
            items_used: art.items_used,
            price: art.price,
            caption: art.caption,
            featured: art.featured,
            image_data: art.image_data
              ? `data:image/png;base64,${art.image_data}`
              : null,
          }));

          // Fetch like counts for all arts
          const likePromises = transformedArts.map(async (art) => {
            try {
              const likeCountResponse = await axios.get(
                `http://localhost:5000/likes?art_image_id=${art.id}`
              );
              return {
                artId: art.id,
                count: likeCountResponse.data.likes
              };
            } catch (error) {
              console.error(`Failed to fetch likes for art ${art.id}:`, error);
              return {
                artId: art.id,
                count: 0
              };
            }
          });

          // Fetch comments for all arts
          const commentPromises = transformedArts.map(async (art) => {
            try {
              const commentsResponse = await axios.get(
                `http://localhost:5000/comments?art_image_id=${art.id}`
              );
              return {
                artId: art.id,
                comments: commentsResponse.data.comments || []
              };
            } catch (error) {
              console.error(`Failed to fetch comments for art ${art.id}:`, error);
              return {
                artId: art.id,
                comments: []
              };
            }
          });

          const [likeResults, commentResults] = await Promise.all([
            Promise.all(likePromises),
            Promise.all(commentPromises)
          ]);

          const initialLikeCounts = {};
          likeResults.forEach(result => {
            initialLikeCounts[result.artId] = result.count;
          });

          const initialComments = {};
          commentResults.forEach(result => {
            initialComments[result.artId] = result.comments;
          });

          setLikeCounts(initialLikeCounts);
          setComments(initialComments);
          setArts(transformedArts);

          // Store most liked art
          let mostLikedArt = null;
          let maxLikes = 0;
          likeResults.forEach(result => {
            if (result.count > maxLikes) {
              maxLikes = result.count;
              mostLikedArt = transformedArts.find(art => art.id === result.artId);
            }
          });

          if (mostLikedArt) {
            localStorage.setItem("mostLikedArt", JSON.stringify(mostLikedArt));
          }
        }
      } catch (error) {
        console.error("Failed to fetch arts:", error);
      }
    };

    fetchArtsAndLikes();
  }, []);

  useEffect(() => {
    const uniqueCategories = [...new Set(arts.map((art) => art.category))];
    setCategories(uniqueCategories);
  }, [arts]);

  const handleImageClick = (art) => {
    setSelectedArt(art);
  };

  const handleCommentClick = async (id) => {
    // If opening comments for the first time, fetch comments
    if (!commentOpen[id]) {
      try {
        const commentsResponse = await axios.get(
          `http://localhost:5000/comments?art_image_id=${id}`
        );
        if (commentsResponse.status === 200) {
          setComments(prev => ({
            ...prev,
            [id]: commentsResponse.data.comments || []
          }));
        }
      } catch (error) {
        console.error(`Failed to fetch comments for art ${id}:`, error);
        setComments(prev => ({
          ...prev,
          [id]: []
        }));
      }
    }

    setCommentOpen((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCloseSnackbar = () => {
    setCopySuccess(false);
  };

  const handleCommentChange = (id, value) => {
    setCommentText((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleCommentSubmit = async (id) => {
    try {
      const artist_id = localStorage.getItem("artist_id");
      const token = localStorage.getItem("token");
      
      if (!artist_id || !token) {
        console.error("User not logged in or token missing");
        alert("Please log in to add comments");
        return;
      }

      if (!commentText[id] || commentText[id].trim() === "") {
        alert("Please enter a comment");
        return;
      }

      const response = await axios.post(
        "http://localhost:5000/comment",
        {
          art_image_id: id,
          comment: commentText[id].trim()
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.status === 201) {
        console.log("Comment added successfully");
        
        // Refresh comments for this art
        const commentsResponse = await axios.get(
          `http://localhost:5000/comments?art_image_id=${id}`
        );
        
        if (commentsResponse.status === 200) {
          setComments(prev => ({
            ...prev,
            [id]: commentsResponse.data.comments || []
          }));
        }

        // Clear the comment input
        setCommentText(prev => ({
          ...prev,
          [id]: ""
        }));
        
        alert("Comment added successfully!");
      }
    } catch (error) {
      console.error("Error adding comment:", error);
      if (error.response) {
        console.error("Server response:", error.response.data);
        alert(`Failed to add comment: ${error.response.data.message || 'Unknown error'}`);
      } else {
        alert("Error submitting comment. Please try again.");
      }
    }
  };

  const handleLikeClick = async (id) => {
    try {
      const artist_id = localStorage.getItem("artist_id");
      if (!artist_id) {
        console.error("User not logged in");
        return;
      }

      const response = await axios.post("http://localhost:5000/like", {
        user_id: artist_id,
        art_image_id: id,
      });

      if (response.status === 201 || response.status === 200) {
        // Toggle like status locally
        const wasLiked = likes[id];
        setLikes(prev => ({
          ...prev,
          [id]: !wasLiked
        }));

        // Update like count
        setLikeCounts(prev => ({
          ...prev,
          [id]: wasLiked ? prev[id] - 1 : prev[id] + 1
        }));

        console.log(response.data.message);
      }
    } catch (error) {
      console.error("Error liking/unliking art:", error);
      if (error.response) {
        console.error("Server response:", error.response.data);
      }
    }
  };

  const handlePurchaseClick = (id) => {
    navigate(`/purchase?id=${id}`);
  };

  const handleShareClick = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopySuccess(true);
  };

  const handleCategoryChange = (event) => {
    const selectedValue = event.target.value;
    setSelectedCategory(selectedValue === "All" ? "" : selectedValue);
  };

  const filteredArts = selectedCategory
    ? arts.filter((art) => art.category === selectedCategory)
    : arts;

  return (
    <div>
      <Navbar />
      <Box className={classes.root}>
        <Container>
          <Select
            value={selectedCategory}
            onChange={handleCategoryChange}
            displayEmpty
            className={classes.select}
            inputProps={{ "aria-label": "Select category" }}
            style={{ marginBottom: '20px', minWidth: '200px' }}
          >
            <MenuItem value="">All Categories</MenuItem>
            {categories.map((category) => (
              <MenuItem key={category} value={category}>
                {category}
              </MenuItem>
            ))}
          </Select>
          <Grid container spacing={4}>
            {filteredArts.map((art) => (
              <Grid item key={art.id} xs={12} sm={6} md={4}>
                <Card className={classes.card}>
                  {art.image_data && (
                    <div>
                      <CardMedia
                        className={classes.media}
                        image={art.image_data}
                        title={art.category}
                        onClick={() => handleImageClick(art)}
                      />
                      {selectedArt === art && (
                        <CardContent className={classes.cardContent}>
                          <Typography variant="h6" color="text.primary">
                            Items Used:
                          </Typography>
                          <Typography variant="body2" color="text.primary">
                            {Array.isArray(art.items_used)
                              ? art.items_used.join(", ")
                              : art.items_used}
                          </Typography>
                        </CardContent>
                      )}
                    </div>
                  )}
                  <CardContent className={classes.cardContent}>
                    <Typography variant="body2" className={classes.caption}>
                      {art.caption}
                    </Typography>
                    <Typography variant="h6" color="text.primary">
                      Price: {art.price}
                    </Typography>
                    <Typography variant="body2" color="text.primary">
                      Likes: {likeCounts[art.id] || 0}
                    </Typography>
                  </CardContent>
                  <CardActions className={classes.cardActions}>
                    <IconButton
                      aria-label="add to favorites"
                      color={likes[art.id] ? "secondary" : "default"}
                      onClick={() => handleLikeClick(art.id)}
                    >
                      <Favorite />
                    </IconButton>

                    <IconButton aria-label="share" onClick={handleShareClick}>
                      <Share />
                    </IconButton>

                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<ShoppingCart />}
                      className={classes.priceButton}
                      onClick={() => handlePurchaseClick(art.id)}
                    >
                      Purchase
                    </Button>

                    <IconButton
                      aria-label="comment"
                      onClick={() => handleCommentClick(art.id)}
                    >
                      <Comment />
                    </IconButton>
                  </CardActions>
                  
                  {/* Comments Section */}
                  {commentOpen[art.id] && (
                    <CardContent className={classes.commentSection}>
                      {/* Display existing comments */}
                      {comments[art.id] && comments[art.id].length > 0 && (
                        <div className={classes.commentsList}>
                          <Typography variant="h6" gutterBottom>
                            Comments ({comments[art.id].length})
                          </Typography>
                          <List dense>
                            {comments[art.id].map((comment, index) => (
                              <React.Fragment key={index}>
                                <ListItem className={classes.commentItem}>
                                  <ListItemText
                                    primary={
                                      <Typography className={classes.commentUser}>
                                        {comment.username || `User ${comment.user_id}`}
                                      </Typography>
                                    }
                                    secondary={
                                      <Typography className={classes.commentText}>
                                        {comment.comment}
                                      </Typography>
                                    }
                                  />
                                </ListItem>
                                {index < comments[art.id].length - 1 && <Divider />}
                              </React.Fragment>
                            ))}
                          </List>
                        </div>
                      )}
                      
                      {/* Add comment input */}
                      <TextField
                        className={classes.commentBox}
                        label="Add a comment"
                        variant="outlined"
                        multiline
                        rows={2}
                        value={commentText[art.id] || ""}
                        onChange={(e) => handleCommentChange(art.id, e.target.value)}
                        style={{ marginTop: '10px' }}
                      />
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() => handleCommentSubmit(art.id)}
                        style={{ marginTop: '10px' }}
                      >
                        Submit Comment
                      </Button>
                    </CardContent>
                  )}
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
      <Footer />
      <Snackbar
        open={copySuccess}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        message="Link copied to clipboard"
      />
    </div>
  );
};

export default UserHomePage;