import React from 'react';
import { Box, Container, Typography, Stack, Divider } from '@mui/material';
import Navbar from './Navbar';

export default function Layout({ children }) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <Box component="main" sx={{ flexGrow: 1, py: { xs: 3, md: 5 } }}>
        {children}
      </Box>
      <Box
        component="footer"
        sx={{
          py: 3.5,
          mt: 'auto',
          borderTop: (theme) => `1px solid ${theme.palette.divider}`,
          backgroundColor: (theme) => theme.palette.background.paper,
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems="center"
            spacing={1.5}
          >
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} <strong>PastelStream</strong> — ศูนย์รวมแอปสตรีมมิ่งพรีเมียมแท้ ส่งรหัสอัตโนมัติ 24 ชั่วโมง
            </Typography>
            <Divider sx={{ display: { xs: 'block', sm: 'none' }, width: '100%' }} />
            <Typography variant="caption" color="text.secondary">
              ปลอดภัยด้วย JWT Authentication • รองรับ Dark & Light Pastel Mode
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
