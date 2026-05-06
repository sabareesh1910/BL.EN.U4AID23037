'use client';
import { useState } from 'react';
import { Box, Typography, Select, MenuItem, FormControl, InputLabel, CircularProgress, Alert, Snackbar, Button, Divider, Paper, IconButton, Tooltip, Switch, FormControlLabel, SelectChangeEvent } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import CloseIcon from '@mui/icons-material/Close';
import { useNotifications } from '../hooks/useNotifications';
import { useUI } from '../context/UIContext';
import NotificationCard from '../components/NotificationCard';
import NotificationSkeleton from '../components/NotificationSkeleton';
import NotificationStats from '../components/NotificationStats';
import { createClientLogger } from '../../../logging_middleware/src/client';
import { PRIORITY_LIMIT_OPTIONS, RECENT_ACTIVITY_PREVIEW_COUNT } from '../constants';

const logger = createClientLogger('page');

export default function Dashboard() {
  const [priorityLimit, setPriorityLimit] = useState<number>(10);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(false);
  const { searchQuery } = useUI();
  const { 
    notifications, 
    priorityNotifications, 
    loading, 
    error, 
    markAsViewed, 
    toastMessage, 
    clearToast, 
    refresh 
  } = useNotifications(priorityLimit, autoRefreshEnabled);

  const handleLimitChange = (event: SelectChangeEvent<number>) => {
    const newLimit = Number(event.target.value);
    logger.info(`Changed priority limit to ${newLimit}`);
    setPriorityLimit(newLimit);
  };

  const filteredPriority = priorityNotifications.filter(n => 
    n.Message.toLowerCase().includes(searchQuery.toLowerCase()) || 
    n.Type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAll = notifications.filter(n => 
    n.Message.toLowerCase().includes(searchQuery.toLowerCase()) || 
    n.Type.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, RECENT_ACTIVITY_PREVIEW_COUNT);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Dashboard
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControlLabel
            control={
              <Switch 
                size="small" 
                checked={autoRefreshEnabled} 
                onChange={(e) => setAutoRefreshEnabled(e.target.checked)} 
              />
            }
            label={<Typography variant="body2" color="text.secondary">Auto-refresh</Typography>}
          />
          <Tooltip title="Manual refresh">
            <IconButton onClick={() => refresh()} disabled={loading} size="small">
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel id="priority-limit-label">Show Top</InputLabel>
            <Select
              labelId="priority-limit-label"
              value={priorityLimit}
              label="Show Top"
              onChange={handleLimitChange}
            >
              {PRIORITY_LIMIT_OPTIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {`Top ${option}`}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <NotificationStats notifications={notifications} />

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 4 }}>
        {/* Priority Inbox Section */}
        <Box sx={{ flex: 1.5 }}>
          <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            Priority Inbox
            <Typography variant="caption" sx={{ px: 1, py: 0.2, bgcolor: 'primary.main', color: 'white', borderRadius: 1 }}>
              Unread
            </Typography>
          </Typography>
          
          {loading ? (
            Array(3).fill(0).map((_, i) => <NotificationSkeleton key={i} />)
          ) : filteredPriority.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', bgcolor: 'transparent' }}>
              <Typography color="text.secondary">
                {searchQuery ? 'No unread priority notifications match your search.' : 'No unread priority notifications at this time.'}
              </Typography>
            </Paper>
          ) : (
            filteredPriority.map(notification => (
              <NotificationCard 
                key={notification.ID} 
                notification={notification} 
                onView={markAsViewed}
                isPriority={true}
              />
            ))
          )}
        </Box>

        {/* Recent Activity Section */}
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Recent Activity</Typography>
          <Paper variant="outlined" sx={{ p: 0, overflow: 'hidden' }}>
            {loading ? (
              <Box sx={{ p: 2 }}>
                <CircularProgress size={24} />
              </Box>
            ) : filteredAll.length === 0 ? (
              <Box sx={{ p: 2 }}>
                <Typography variant="body2" color="text.secondary">No recent notifications.</Typography>
              </Box>
            ) : (
              filteredAll.map((notification, index) => (
                <Box key={notification.ID}>
                  <Box sx={{ p: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Box sx={{ 
                      width: 8, height: 8, borderRadius: '50%', 
                      bgcolor: notification.isViewed ? 'transparent' : 'primary.main',
                      flexShrink: 0
                    }} />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: notification.isViewed ? 400 : 600 }} noWrap>
                        {notification.Message}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {notification.Type} • {notification.Timestamp.split(' ')[1]}
                      </Typography>
                    </Box>
                    <Button size="small" variant="text" onClick={() => markAsViewed(notification.ID)} disabled={notification.isViewed}>
                      {notification.isViewed ? 'Read' : 'Mark Read'}
                    </Button>
                  </Box>
                  {index < filteredAll.length - 1 && <Divider />}
                </Box>
              ))
            )}
          </Paper>
        </Box>
      </Box>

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
