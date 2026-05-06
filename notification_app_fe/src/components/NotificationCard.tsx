'use client';
import { Card, CardContent, Typography, Chip, Box, IconButton, Tooltip } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { AppNotification } from '../types';
import { format } from 'date-fns';

interface Props {
  notification: AppNotification;
  onView: (id: string) => void;
  isPriority?: boolean;
}

export default function NotificationCard({ notification, onView, isPriority = false }: Props) {
  const { ID, Type, Message, Timestamp, isViewed } = notification;

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Placement': return 'error';
      case 'Result': return 'warning';
      case 'Event': return 'info';
      default: return 'default';
    }
  };

  const formattedDate = () => {
    try {
      const validIso = Timestamp.replace(' ', 'T');
      return format(new Date(validIso), 'MMM dd, yyyy h:mm a');
    } catch {
      return Timestamp;
    }
  };

  const readableTimestamp = formattedDate();

  return (
    <Card 
      sx={{ 
        mb: 2, 
        borderLeft: isViewed ? '4px solid transparent' : '4px solid #1976d2',
        backgroundColor: isViewed ? 'background.paper' : '#f0f7ff',
        transition: '0.3s',
        '&:hover': {
          boxShadow: 3
        }
      }}
    >
      <CardContent sx={{ pb: '16px !important', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <Box sx={{ flexGrow: 1 }}>
          <Box sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
            <Chip 
              label={Type} 
              color={getTypeColor(Type)} 
              size="small" 
              sx={{ fontWeight: 'bold' }}
            />
            {isPriority && !isViewed && (
              <Chip label="Priority" color="secondary" size="small" variant="outlined" />
            )}
            {!isViewed && (
              <Chip label="New" color="primary" size="small" />
            )}
          </Box>
          <Typography variant="body1" sx={{ fontWeight: isViewed ? 'normal' : 'bold', mb: 1 }}>
            {Message}
          </Typography>
          <Typography variant="caption" color="text.secondary" aria-label={`Received ${readableTimestamp}`}>
            {readableTimestamp}
          </Typography>
        </Box>
        <Box>
          <Tooltip title={isViewed ? "Viewed" : "Mark as viewed"}>
            <IconButton 
              onClick={() => !isViewed && onView(ID)}
              color={isViewed ? "success" : "default"}
              aria-label={isViewed ? `Notification already viewed: ${Message}` : `Mark notification as viewed: ${Message}`}
            >
              {isViewed ? <CheckCircleIcon /> : <CheckCircleOutlineIcon />}
            </IconButton>
          </Tooltip>
        </Box>
      </CardContent>
    </Card>
  );
}
