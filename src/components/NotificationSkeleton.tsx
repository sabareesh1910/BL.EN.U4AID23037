'use client';
import { Card, CardContent, Box, Skeleton } from '@mui/material';

/**
 * NotificationSkeleton — loading placeholder using MUI Skeleton.
 * Shown while notifications are being fetched to prevent layout shift.
 */
export default function NotificationSkeleton() {
  return (
    <Card sx={{ mb: 2, borderLeft: '4px solid', borderColor: 'grey.200' }}>
      <CardContent sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
        <Box sx={{ flexGrow: 1 }}>
          {/* Type chip + badges row */}
          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
            <Skeleton variant="rounded" width={80} height={24} />
            <Skeleton variant="rounded" width={50} height={24} />
          </Box>
          {/* Message line */}
          <Skeleton variant="text" width="85%" height={24} sx={{ mb: 0.5 }} />
          <Skeleton variant="text" width="60%" height={20} />
          {/* Timestamp */}
          <Skeleton variant="text" width={150} height={16} sx={{ mt: 0.5 }} />
        </Box>
        {/* Action icon */}
        <Skeleton variant="circular" width={40} height={40} />
      </CardContent>
    </Card>
  );
}
