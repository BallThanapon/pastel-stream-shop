import React, { useState, useEffect, useCallback } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import {
  Container,
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Stack,
  Button,
  Paper,
  IconButton,
  Tooltip,
  CircularProgress,
  Snackbar,
  Alert,
  alpha,
  useTheme,
} from '@mui/material';
import {
  ContentCopyRounded,
  StorefrontRounded,
  EventAvailableRounded,
  KeyRounded,
} from '@mui/icons-material';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function OrdersPage() {
  const theme = useTheme();
  const router = useRouter();
  const { loading: authLoading, isAuthenticated } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders/my');
      setOrders(res.data.data.orders || []);
    } catch (err) {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login');
    } else if (isAuthenticated) {
      fetchOrders();
    }
  }, [authLoading, isAuthenticated, router, fetchOrders]);

  const copyOrderInfo = (order) => {
    const content = `${order.product_name} (${order.duration_days} วัน)\nบัญชี: ${order.delivered_account}\nรหัสเข้าใช้: ${order.delivered_info}`;
    navigator.clipboard.writeText(content);
    setCopiedMsg(true);
  };

  if (authLoading || !isAuthenticated) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 4 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            ประวัติการซื้อ & รหัสสตรีมมิ่งของคุณ
          </Typography>
          <Typography variant="body2" color="text.secondary">
            ตรวจสอบอีเมล รหัสผ่าน PIN และวันหมดอายุของทุกแพ็กเกจที่คุณสั่งซื้อได้ที่นี่
          </Typography>
        </Box>
        <Button component={NextLink} href="/" variant="contained" startIcon={<StorefrontRounded />}>
          ซื้อแพ็กเกจเพิ่ม
        </Button>
      </Stack>

      {loading ? (
        <Box sx={{ py: 8, textAlign: 'center' }}>
          <CircularProgress />
        </Box>
      ) : orders.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 5 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            คุณยังไม่มีประวัติการสั่งซื้อแพ็กเกจ
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            เลือกแอปสตรีมมิ่งที่คุณชื่นชอบในราคาน่ารัก เริ่มต้นเพียงหลักสิบบาท!
          </Typography>
          <Button component={NextLink} href="/" variant="contained" color="primary">
            ไปเลือกดูแพ็กเกจหน้าร้าน
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {orders.map((order) => (
            <Grid item xs={12} md={6} key={order.id}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
                          borderRadius: '15px',
                          backgroundColor: order.accent_color || theme.palette.primary.main,
                          color: '#FFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                        }}
                      >
                        {order.logo_text || 'VIP'}
                      </Box>
                      <Box>
                        <Typography variant="h6" fontWeight={800}>
                          {order.product_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {order.order_no} • ซื้อเมื่อ {new Date(order.created_at).toLocaleString('th-TH')}
                        </Typography>
                      </Box>
                    </Box>

                    <Chip
                      label={`${order.duration_days} วัน • ฿${order.price.toLocaleString()}`}
                      color="primary"
                      size="small"
                    />
                  </Stack>

                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: 3.5,
                      backgroundColor: alpha(theme.palette.secondary.main, 0.08),
                      border: `1px dashed ${alpha(theme.palette.secondary.main, 0.35)}`,
                      mb: 2,
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.8 }}>
                      <Stack direction="row" spacing={0.8} alignItems="center">
                        <KeyRounded sx={{ fontSize: 17, color: 'secondary.main' }} />
                        <Typography variant="caption" fontWeight={700} color="secondary.main">
                          ข้อมูลบัญชีพร้อมเข้าใช้งาน
                        </Typography>
                      </Stack>
                      <Tooltip title="คัดลอกบัญชีและรหัสผ่าน">
                        <IconButton size="small" onClick={() => copyOrderInfo(order)}>
                          <ContentCopyRounded fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>

                    <Typography variant="body2" sx={{ mb: 0.5, wordBreak: 'break-all' }}>
                      <strong>บัญชีผู้ใช้:</strong> {order.delivered_account}
                    </Typography>
                    <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                      <strong>รหัส & ข้อมูลจอ:</strong> {order.delivered_info}
                    </Typography>
                  </Paper>

                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Stack direction="row" spacing={0.8} alignItems="center">
                      <EventAvailableRounded sx={{ fontSize: 17, color: 'success.main' }} />
                      <Typography variant="caption" color="text.secondary">
                        ใช้ได้ถึงวันที่:{' '}
                        <strong>{new Date(order.expires_at).toLocaleDateString('th-TH')}</strong>
                      </Typography>
                    </Stack>
                    <Chip label="ใช้งานได้ปกติ" size="small" color="success" variant="outlined" />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Snackbar
        open={copiedMsg}
        autoHideDuration={2200}
        onClose={() => setCopiedMsg(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" sx={{ borderRadius: 3 }}>
          คัดลอกบัญชีและรหัสผ่านเรียบร้อยแล้ว!
        </Alert>
      </Snackbar>
    </Container>
  );
}
