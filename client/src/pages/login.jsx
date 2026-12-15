import React, { useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import {
  Container,
  Card,
  CardContent,
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  Stack,
  Divider,
  CircularProgress,
  alpha,
  useTheme,
} from '@mui/material';
import { LoginRounded, AutoFixHighRounded } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const theme = useTheme();
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await login(email, password);
      router.push('/');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบอีเมลและรหัสผ่าน');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = () => {
    setEmail('demo@pastelstream.com');
    setPassword('password123');
  };

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 2, md: 5 } }}>
      <Card>
        <CardContent sx={{ p: { xs: 3, sm: 4.5 } }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Typography variant="h4" fontWeight={800} gutterBottom>
              เข้าสู่ระบบ
            </Typography>
            <Typography variant="body2" color="text.secondary">
              เข้าสู่ระบบด้วย JWT เพื่อเติมเงินและสั่งซื้อแพ็กเกจสตรีมมิ่ง
            </Typography>
          </Box>

          {router.query.expired && (
            <Alert severity="info" sx={{ mb: 2.5 }}>
              เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง
            </Alert>
          )}

          {errorMsg && (
            <Alert severity="error" sx={{ mb: 2.5 }}>
              {errorMsg}
            </Alert>
          )}

          <Box
            sx={{
              p: 2,
              mb: 3,
              borderRadius: 3.5,
              backgroundColor: alpha(theme.palette.secondary.main, 0.1),
              border: `1px dashed ${alpha(theme.palette.secondary.main, 0.4)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <Box>
              <Typography variant="caption" fontWeight={700} color="secondary.main" display="block">
                บัญชีทดสอบพร้อมเงิน 500 บาท
              </Typography>
              <Typography variant="caption" color="text.secondary">
                demo@pastelstream.com / password123
              </Typography>
            </Box>
            <Button
              size="small"
              variant="outlined"
              color="secondary"
              startIcon={<AutoFixHighRounded />}
              onClick={fillDemoAccount}
            >
              กรอกอัตโนมัติ
            </Button>
          </Box>

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2.2}>
              <TextField
                label="อีเมล (Email)"
                type="email"
                fullWidth
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <TextField
                label="รหัสผ่าน (Password)"
                type="password"
                fullWidth
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                fullWidth
                disabled={submitting}
                startIcon={
                  submitting ? <CircularProgress size={20} color="inherit" /> : <LoginRounded />
                }
              >
                {submitting ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
              </Button>
            </Stack>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Typography variant="body2" align="center" color="text.secondary">
            ยังไม่มีบัญชีสมาชิกใช่ไหม?{' '}
            <Button component={NextLink} href="/register" color="primary" sx={{ fontWeight: 700 }}>
              สมัครสมาชิกฟรีที่นี่
            </Button>
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
}
