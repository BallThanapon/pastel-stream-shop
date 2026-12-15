import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Box,
  Typography,
  TextField,
  Button,
  Stack,
  Chip,
  Alert,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  CircularProgress,
  alpha,
  useTheme,
} from '@mui/material';
import {
  AccountBalanceWalletRounded,
  QrCode2Rounded,
  PhoneIphoneRounded,
  CreditCardRounded,
  RedeemRounded,
  AddCircleOutlineRounded,
} from '@mui/icons-material';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const PRESET_AMOUNTS = [50, 100, 199, 300, 500, 1000];

const PAYMENT_METHODS = [
  { id: 'promptpay', label: 'PromptPay QR (ฟรีค่าธรรมเนียม)', icon: <QrCode2Rounded /> },
  { id: 'truemoney', label: 'TrueMoney Wallet', icon: <PhoneIphoneRounded /> },
  { id: 'credit_card', label: 'บัตรเครดิต / เดบิต', icon: <CreditCardRounded /> },
  { id: 'voucher', label: 'ซองของขวัญ / โค้ดเติมเงิน', icon: <RedeemRounded /> },
];

export default function TopupPage() {
  const theme = useTheme();
  const router = useRouter();
  const { user, loading: authLoading, isAuthenticated, updateBalance } = useAuth();

  const [amount, setAmount] = useState(199);
  const [method, setMethod] = useState('promptpay');
  const [referenceCode, setReferenceCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [history, setHistory] = useState([]);

  const loadHistory = useCallback(async () => {
    try {
      const res = await api.get('/wallet/history');
      setHistory(res.data.data.history || []);
    } catch (err) {
      // handled by interceptor
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login');
    } else if (isAuthenticated) {
      loadHistory();
    }
  }, [authLoading, isAuthenticated, router, loadHistory]);

  const handleTopup = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    setSubmitting(true);

    try {
      const res = await api.post('/wallet/topup', {
        amount: Number(amount),
        method,
        referenceCode,
      });
      updateBalance(res.data.data.balance);
      setFeedback({
        type: 'success',
        message: res.data.message || 'เติมเงินเข้ากระเป๋าสำเร็จเรียบร้อย!',
      });
      setReferenceCode('');
      loadHistory();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'เกิดข้อผิดพลาดในการเติมเงิน',
      });
    } finally {
      setSubmitting(false);
    }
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
      <Box sx={{ mb: 3.5 }}>
        <Typography variant="h4" fontWeight={800} gutterBottom>
          ระบบเติมเงินเข้ากระเป๋า (Wallet Top-up)
        </Typography>
        <Typography variant="body2" color="text.secondary">
          ยอดเงินจะปรับขึ้นอัตโนมัติทันทีหลังยืนยันรายการ พร้อมนำไปซื้อแพ็กเกจสตรีมมิ่งได้ทุกหมวดหมู่
        </Typography>
      </Box>

      <Grid container spacing={3.5}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
              {feedback.message && (
                <Alert severity={feedback.type || 'info'} sx={{ mb: 3 }}>
                  {feedback.message}
                </Alert>
              )}

              <Box component="form" onSubmit={handleTopup}>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
                  1. เลือกช่องทางการเติมเงิน
                </Typography>

                <Grid container spacing={1.5} sx={{ mb: 3 }}>
                  {PAYMENT_METHODS.map((pm) => {
                    const selected = method === pm.id;
                    return (
                      <Grid item xs={12} sm={6} key={pm.id}>
                        <Paper
                          elevation={0}
                          onClick={() => setMethod(pm.id)}
                          sx={{
                            p: 1.8,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            borderRadius: 3.5,
                            border: selected
                              ? `2px solid ${theme.palette.primary.main}`
                              : `1px solid ${theme.palette.divider}`,
                            backgroundColor: selected
                              ? alpha(theme.palette.primary.main, 0.1)
                              : 'transparent',
                          }}
                        >
                          <Box sx={{ color: selected ? 'primary.main' : 'text.secondary', display: 'flex' }}>
                            {pm.icon}
                          </Box>
                          <Typography variant="body2" fontWeight={selected ? 700 : 500}>
                            {pm.label}
                          </Typography>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>

                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
                  2. เลือกหรือระบุจำนวนเงินที่ต้องการเติม (บาท)
                </Typography>

                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1, mb: 2 }}>
                  {PRESET_AMOUNTS.map((preset) => (
                    <Chip
                      key={preset}
                      label={`฿${preset.toLocaleString()}`}
                      clickable
                      color={Number(amount) === preset ? 'secondary' : 'default'}
                      variant={Number(amount) === preset ? 'filled' : 'outlined'}
                      onClick={() => setAmount(preset)}
                      sx={{ height: 38, px: 1, fontSize: '0.92rem' }}
                    />
                  ))}
                </Stack>

                <Stack spacing={2.2}>
                  <TextField
                    label="จำนวนเงิน (ขั้นต่ำ 10 บาท)"
                    type="number"
                    fullWidth
                    required
                    inputProps={{ min: 10, max: 50000, step: '1' }}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />

                  <TextField
                    label="รหัสอ้างอิงสลิป / ลิงก์ซองของขวัญ (เว้นว่างเพื่อจำลองเติมเงินอัตโนมัติ)"
                    fullWidth
                    placeholder="เช่น SLIP-20250101 หรือเว้นว่างไว้เพื่อทดสอบระบบ"
                    value={referenceCode}
                    onChange={(e) => setReferenceCode(e.target.value)}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="large"
                    disabled={submitting}
                    startIcon={
                      submitting ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : (
                        <AddCircleOutlineRounded />
                      )
                    }
                  >
                    {submitting
                      ? 'กำลังตรวจสอบยอดเงิน...'
                      : `ยืนยันเติมเงิน +฿${Number(amount || 0).toLocaleString()}`}
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Stack spacing={3}>
            <Card
              sx={{
                background:
                  theme.palette.mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(255,158,187,0.25) 0%, rgba(184,169,255,0.22) 100%)'
                    : 'linear-gradient(135deg, #FFE5EC 0%, #E2EAFC 100%)',
              }}
            >
              <CardContent sx={{ p: 3.5 }}>
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                  <AccountBalanceWalletRounded color="primary" />
                  <Typography variant="subtitle2" color="text.secondary">
                    ยอดเงินคงเหลือปัจจุบัน
                  </Typography>
                </Stack>
                <Typography variant="h3" fontWeight={800} color="primary.main">
                  ฿{Number(user?.balance || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  บัญชีผู้ใช้: {user?.email}
                </Typography>
              </CardContent>
            </Card>

            <Card>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                  ประวัติการเติมเงินล่าสุด
                </Typography>

                {history.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                    ยังไม่มีประวัติการเติมเงิน
                  </Typography>
                ) : (
                  <Box sx={{ overflowX: 'auto' }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>ช่องทาง</TableCell>
                          <TableCell align="right">จำนวนเงิน</TableCell>
                          <TableCell align="right">สถานะ</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {history.slice(0, 8).map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <Typography variant="body2" fontWeight={600}>
                                {item.method.toUpperCase()}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(item.created_at).toLocaleString('th-TH')}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" fontWeight={700} color="success.main">
                                +฿{item.amount.toLocaleString()}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Chip label="สำเร็จ" size="small" color="success" variant="outlined" />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
}
