import React, { useEffect, useState } from 'react';
import { 
  AppBar, 
  Button, 
  Card, 
  CardContent, 
  Container, 
  Toolbar, 
  Typography,
  Box,
  CircularProgress,
  Alert,
  Snackbar,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Delete, Person, Email, Phone, Security, Warning } from '@mui/icons-material';

const AdminHome = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, user: null });
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Please log in to access this page');
        setLoading(false);
        return;
      }

      const response = await axios.get('http://localhost:5000/getusers', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      setUsers(response.data);
    } catch (error) {
      console.error('❌ Error fetching users:', error);
      
      if (error.response?.status === 403) {
        setError('Admin privileges required.');
      } else if (error.response?.status === 401) {
        setError('Session expired. Please log in again.');
        localStorage.clear();
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError('Failed to fetch users. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (user) => {
    setDeleteDialog({ open: true, user });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.user) return;

    const user = deleteDialog.user;
    setDeleteLoading(true);

    try {
      const token = localStorage.getItem('token');
      
      console.log('🔄 Attempting to delete user:', user.artist_id);
      console.log('🔑 Token present:', !!token);
      
      // Try with request body instead of query parameters
      const response = await axios.delete('http://localhost:5000/deleteuser', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        data: {
          id: user.artist_id
        }
      });
      
      console.log('✅ Delete response:', response.data);
      
      setUsers(users.filter(u => u.artist_id !== user.artist_id));
      setSuccess(`User "${user.username}" deleted successfully`);
      setDeleteDialog({ open: false, user: null });
      
    } catch (error) {
      console.error('❌ FULL DELETE ERROR:', error);
      console.error('❌ Error response data:', error.response?.data);
      console.error('❌ Error status:', error.response?.status);
      console.error('❌ Error headers:', error.response?.headers);
      
      let errorMessage = 'Failed to delete user. ';
      
      if (error.response?.data) {
        const serverError = error.response.data;
        errorMessage += `Server error: ${serverError.message || serverError.error || 'Unknown server error'}`;
        
        // Check for specific database errors
        if (serverError.error && serverError.error.includes('foreign key')) {
          errorMessage += ' This user has related records (arts, purchases, etc.) that must be deleted first.';
        }
      } else if (error.request) {
        errorMessage += 'No response from server. Check if backend is running.';
      } else {
        errorMessage += error.message;
      }
      
      setError(errorMessage);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({ open: false, user: null });
  };

  const handleCloseSnackbar = () => {
    setError('');
    setSuccess('');
  };

  const getUserTypeColor = (type) => {
    switch (type) {
      case 'admin': return 'error';
      case 'artist': return 'primary';
      case 'user': return 'secondary';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      {/* Header and main content remains the same */}
      {/* ... (same as previous code) ... */}
      <AppBar position="static" sx={{ backgroundColor: '#004080' }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            Artistic Creation Management
          </Typography>
          <Button color="inherit" onClick={() => navigate('/admins-home')}>Manage Users</Button>
          <Button color="inherit" onClick={() => navigate('/admin-arts')}>Manage Arts</Button>
          <Button color="inherit" onClick={() => navigate('/view-queries')}>View Queries</Button>
          <Button color="inherit" onClick={() => navigate('/view-transaction')}>View Transactions</Button>
          <Button color="inherit" onClick={() => {
            localStorage.clear();
            navigate('/login');
          }}>Logout</Button>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Container component="main" sx={{ flexGrow: 1, py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: '#2c3e50' }}>
            User Management
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Manage all registered users in the system
          </Typography>
        </Box>

        {/* Loading State */}
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
            <CircularProgress size={60} />
            <Typography sx={{ ml: 2 }}>Loading users...</Typography>
          </Box>
        )}

        {/* Error State */}
        {error && (
          <Alert 
            severity="error" 
            sx={{ mb: 3 }}
            action={
              <Button color="inherit" size="small" onClick={fetchUsers}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {/* Users Grid */}
        {!loading && users.length > 0 && (
          <>
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">
                Total Users: <Chip label={users.length} color="primary" />
              </Typography>
              <Button 
                variant="outlined" 
                onClick={fetchUsers}
                startIcon={<Security />}
              >
                Refresh Users
              </Button>
            </Box>
            <Grid container spacing={3}>
              {users.map(user => (
                <Grid item xs={12} md={6} lg={4} key={user.artist_id}>
                  <Card 
                    sx={{ 
                      borderRadius: 3,
                      boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                      transition: 'all 0.3s ease-in-out',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 48px rgba(0,0,0,0.15)',
                      }
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      {/* User Header */}
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Person sx={{ mr: 1, color: 'primary.main' }} />
                        <Typography variant="h6" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
                          {user.username}
                        </Typography>
                        <Chip 
                          label={user.type_of_user} 
                          color={getUserTypeColor(user.type_of_user)}
                          size="small"
                        />
                      </Box>

                      {/* User Details */}
                      <Box sx={{ mb: 3 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          <strong>Artist ID:</strong> {user.artist_id}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Email sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                          <Typography variant="body2">
                            {user.email}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Phone sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                          <Typography variant="body2">
                            {user.contact_no}
                          </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Name:</strong> {user.first_name} {user.last_name}
                        </Typography>
                      </Box>

                      {/* Delete Button */}
                      <Button 
                        variant="contained" 
                        color="error"
                        startIcon={<Delete />}
                        onClick={() => handleDeleteClick(user)}
                        fullWidth
                        sx={{
                          borderRadius: 2,
                          py: 1,
                          textTransform: 'none',
                          fontWeight: 'bold',
                        }}
                      >
                        Delete User
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </>
        )}

        {/* Empty State */}
        {!loading && users.length === 0 && !error && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h5" color="text.secondary" gutterBottom>
              No Users Found
            </Typography>
            <Typography variant="body1" color="text.secondary">
              There are no registered users in the system yet.
            </Typography>
          </Box>
        )}
      </Container>
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={handleDeleteCancel}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title" sx={{ color: 'error.main' }}>
          <Warning sx={{ mr: 1, verticalAlign: 'middle' }} />
          Confirm User Deletion
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete user <strong>"{deleteDialog.user?.username}"</strong>?
            <br />
            <br />
            <strong>Artist ID:</strong> {deleteDialog.user?.artist_id}
            <br />
            <strong>Email:</strong> {deleteDialog.user?.email}
            <br />
            <br />
            This action cannot be undone and will permanently remove the user from the system.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} disabled={deleteLoading}>
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            variant="contained"
            disabled={deleteLoading}
            startIcon={deleteLoading ? <CircularProgress size={16} /> : <Delete />}
          >
            {deleteLoading ? 'Deleting...' : 'Delete User'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Footer and Snackbar remain the same */}
    </Box>
  );
};

export default AdminHome;