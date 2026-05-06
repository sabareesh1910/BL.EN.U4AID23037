'use client';
import { Box, Typography, Select, MenuItem, FormControl, InputLabel, Alert, Pagination, Snackbar, IconButton, Tooltip, Paper, SelectChangeEvent } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import CloseIcon from '@mui/icons-material/Close';
import { useNotifications } from '../../hooks/useNotifications';
import { useUI } from '../../context/UIContext';
import NotificationCard from '../../components/NotificationCard';
import NotificationSkeleton from '../../components/NotificationSkeleton';
import { createClientLogger } from '../../../../logging_middleware/src/client';
import { NOTIFICATION_TYPES, PAGE_SIZE_OPTIONS } from '../../constants';

const logger = createClientLogger('page');

export default function NotificationsPage() {
  const { searchQuery } = useUI();
  const { 
    notifications, 
    loading, 
    error, 
    markAsViewed, 
    toastMessage, 
    clearToast, 
    page, 
    setPage, 
    limit, 
    setLimit, 
    filterType, 
    setFilterType,
    refresh 
  } = useNotifications(10);

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    logger.info(`Navigated to page ${value}`);
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLimitChange = (event: SelectChangeEvent<number>) => {
    const nextLimit = Number(event.target.value);
    logger.info(`Changed items per page limit to ${nextLimit}`);
    setLimit(nextLimit);
    setPage(1);
  };

  const handleTypeChange = (event: SelectChangeEvent<string>) => {
    logger.info(`Filtered notifications by type ${event.target.value}`);
    setFilterType(event.target.value as string);
    setPage(1);
  };

  const filteredNotifications = notifications.filter(n => 
    n.Message.toLowerCase().includes(searchQuery.toLowerCase()) || 
    n.Type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Notifications
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Tooltip title="Manual refresh">
            <IconButton onClick={() => refresh()} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="filter-type-label">Filter Type</InputLabel>
            <Select
              labelId="filter-type-label"
              value={filterType}
              label="Filter Type"
              onChange={handleTypeChange}
            >
              {NOTIFICATION_TYPES.map((type) => (
                <MenuItem key={type} value={type}>
                  {type === 'All' ? 'All Types' : type}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel id="items-limit-label">Items per page</InputLabel>
            <Select
              labelId="items-limit-label"
              value={limit}
              label="Items per page"
              onChange={handleLimitChange}
            >
              {PAGE_SIZE_OPTIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ maxWidth: 800 }}>
          {Array(5).fill(0).map((_, i) => <NotificationSkeleton key={i} />)}
        </Box>
      ) : filteredNotifications.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 8, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No notifications found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {searchQuery 
              ? `No results for "${searchQuery}" in ${filterType === 'All' ? 'any category' : filterType}.` 
              : `You have no ${filterType === 'All' ? '' : filterType.toLowerCase() + ' '}notifications at the moment.`}
          </Typography>
        </Paper>
      ) : (
        <>
          <Box sx={{ maxWidth: 800 }}>
            {filteredNotifications.map(notification => (
              <NotificationCard 
                key={notification.ID} 
                notification={notification} 
                onView={markAsViewed}
              />
            ))}
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, mb: 4 }}>
            <Pagination 
              count={10} 
              page={page} 
              onChange={handlePageChange} 
              color="primary" 
              size="large"
              sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}
            />
          </Box>
        </>
      )}

      <Snackbar
        open={!!toastMessage}
        autoHideDuration={4000}
        onClose={clearToast}
        message={toastMessage}
        action={
          <IconButton size="small" color="inherit" onClick={clearToast}>
            <CloseIcon fontSize="small" />
          </IconButton>
        }
      />
    </Box>
  );
}
