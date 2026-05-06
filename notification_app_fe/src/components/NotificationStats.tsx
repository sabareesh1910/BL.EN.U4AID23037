'use client';
import React from 'react';
import { Card, CardContent, Typography, Grid, Box, alpha } from '@mui/material';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import AssessmentIcon from '@mui/icons-material/Assessment';
import EventIcon from '@mui/icons-material/Event';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import { AppNotification } from '../types';

interface StatsProps {
  notifications: AppNotification[];
}

export default function NotificationStats({ notifications }: StatsProps) {
  const unreadCount = notifications.filter(n => !n.isViewed).length;
  const placementCount = notifications.filter(n => n.Type === 'Placement').length;
  const resultCount = notifications.filter(n => n.Type === 'Result').length;
  const eventCount = notifications.filter(n => n.Type === 'Event').length;

  const statCards = [
    { label: 'Unread', value: unreadCount, icon: <NotificationsActiveIcon />, color: '#1976d2' },
    { label: 'Placements', value: placementCount, icon: <AssignmentIndIcon />, color: '#d32f2f' },
    { label: 'Results', value: resultCount, icon: <AssessmentIcon />, color: '#ed6c02' },
    { label: 'Events', value: eventCount, icon: <EventIcon />, color: '#0288d1' },
  ];

  return (
    <Grid container spacing={2} sx={{ mb: 4 }}>
      {statCards.map((stat) => (
        <Grid key={stat.label} size={{ xs: 6, sm: 3 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Box sx={{ 
                  p: 1, 
                  borderRadius: 1, 
                  backgroundColor: alpha(stat.color, 0.1),
                  color: stat.color,
                  display: 'flex',
                  mr: 1.5
                }}>
                  {stat.icon}
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  {stat.label}
                </Typography>
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                {stat.value}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
