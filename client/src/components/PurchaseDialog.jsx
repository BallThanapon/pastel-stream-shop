import React, { useState } from 'react';
import NextLink from 'next/link';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  Stack,
  Divider,
  Alert,
  CircularProgress,
  Paper,
  IconButton,
  Tooltip,
  alpha,
  useTheme,
} from '@mui/material';
import {
  CheckCircleRounded,
  ContentCopyRounded,
  AccountBalanceWalletRounded,
  ShoppingCartCheckoutRounded,
  LoginRounded,
} from '@mui/icons-material';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function PurchaseDialog({ open, onClose, product, plan, onPurchaseSuccess }) {
  const theme = useTheme();
  const { user, isAuthenticated, updateBalance } = useAuth();

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!product || !plan) return null;

  const userBalance = Number(user?.balance || 0);
  const hasEnoughBalance = userBalance >= plan.price;

  const handleCloseDialog = () => {
    if (submitting) return;
    setErrorMsg('');
    setCompletedOrder(null);
    setCopied(false);
    onClose();
  };

  const handleConfirmPurchase = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await api.post('/orders', { planId: plan.id });
      const { order, remainingBalance } = res.data.data;
      updateBalance(remainingBalance);
      setCompletedOrder(order);
      if (onPurchaseSuccess) {
        onPurchaseSuccess(order);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'ไม่สามารถทำรายการสั่งซื้อได้ กรุณาลองใหม่');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCredentials = () => {
    if (!completedOrder) return;
    const text = `${completedOrder.product_name} (${completedOrder.duration_days} วัน)\nบัญชี: ${completedOrder.delivered_account}\nข้อมูลเข้าใช้: ${completedOrder.delivered_info}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
      {completedOrder ? (
        <>
          <DialogTitle sx={{ textAlign: 'center', pt: 3.5 }}>
            <CheckCircleRounded sx={{ fontSize: 58, color: 'success.main', mb: 1 }} />
            <Typography variant="h5" fontWeight={800}>
              ชำระเงินสำเร็จ! พร้อมรับชมทันที
            </Typography>
            <Typography variant="body2" color="text.secondary">
              หมายเลขคำสั่งซื้อ: {completedOrder.order_no}
            </Typography>
          </DialogTitle>

          <DialogContent>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 4,
                backgroundColor: alpha(theme.palette.success.main, 0.1),
                border: `1px dashed ${theme.palette.success.main}`,
                mb: 2,
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="subtitle2" fontWeight={700} color="success.main">
                  ข้อมูลบัญชีพรีเมียมของคุณ
                </Typography>
                <Tooltip title={copied ? 'คัดลอกแล้ว!' : 'คัดลอกข้อมูล'}>
                  <IconButton size="small" onClick={handleCopyCredentials} color="success">
                    <ContentCopyRounded fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>

              <Typography variant="body2" sx={{ mb: 0.6 }}>
                <strong>แพ็กเกจ:</strong> {completedOrder.product_name} ({completedOrder.duration_days} วัน)
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.6, wordBreak: 'break-all' }}>
                <strong>อีเมล / บัญชี:</strong> {completedOrder.delivered_account}
              </Typography>
              <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                <strong>รหัสผ่าน & PIN:</strong> {completedOrder.delivered_info}
              </Typography>
            </Paper>

            <Alert severity="info" sx={{ borderRadius: 3 }}>
              คุณสามารถกลับมาดูรหัสผ่านและวันหมดอายุย้อนหลังได้ทุกเมื่อที่เมนู{' '}
              <strong>ประวัติการซื้อ & รหัสที่ได้</strong>
            </Alert>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
            <Button component={NextLink} href="/orders" variant="outlined" color="secondary" fullWidth>
              ดูประวัติคำสั่งซื้อทั้งหมด
            </Button>
            <Button onClick={handleCloseDialog} variant="contained" color="primary" fullWidth>
              เสร็จสิ้น
            </Button>
          </DialogActions>
        </>
      ) : (
        <>
          <DialogTitle sx={{ pb: 1 }}>
            <Typography variant="h6" fontWeight={800}>
              ยืนยันการสั่งซื้อแพ็กเกจสตรีมมิ่ง
            </Typography>
            <Typography variant="body2" color="text.secondary">
              ระบบจัดส่งบัญชีอัตโนมัติทันทีหลังตัดยอดเงินสำเร็จ
            </Typography>
          </DialogTitle>

          <DialogContent>
            {errorMsg && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>
                {errorMsg}
              </Alert>
            )}

            <Paper
              elevation={0}
              sx={{
                p: 2.2,
                mb: 2.5,
                borderRadius: 3.5,
                backgroundColor: alpha(product.accent_color || theme.palette.primary.main, 0.1),
                border: `1px solid ${alpha(product.accent_color || theme.palette.primary.main, 0.25)}`,
              }}
            >
              <Typography variant="subtitle1" fontWeight={800}>
                {product.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                ตัวเลือก: <strong>{plan.plan_name}</strong> • ระยะเวลาใช้งาน{' '}
                <strong>{plan.duration_days} วัน</strong>
              </Typography>
              <Divider sx={{ my: 1.2 }} />
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body2" fontWeight={600}>
                  ราคาสุทธิ
                </Typography>
                <Typography variant="h5" fontWeight={800} color="primary.main">
                  ฿{plan.price.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </Typography>
              </Stack>
            </Paper>

            {!isAuthenticated ? (
              <Alert severity="warning" sx={{ borderRadius: 3 }}>
                กรุณาเข้าสู่ระบบหรือสมัครสมาชิกก่อนทำการสั่งซื้อสินค้า
              </Alert>
            ) : (
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AccountBalanceWalletRounded color={hasEnoughBalance ? 'success' : 'error'} />
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      ยอดเงินคงเหลือในกระเป๋าของคุณ
                    </Typography>
                    <Typography variant="subtitle1" fontWeight={700}>
                      ฿{userBalance.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </Typography>
                  </Box>
                </Box>

                {!hasEnoughBalance && (
                  <Button component={NextLink} href="/topup" size="small" variant="contained" color="secondary">
                    เติมเงินเพิ่ม
                  </Button>
                )}
              </Paper>
            )}
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
            <Button onClick={handleCloseDialog} color="inherit" disabled={submitting}>
              ยกเลิก
            </Button>

            {!isAuthenticated ? (
              <Button
                component={NextLink}
                href="/login"
                variant="contained"
                color="primary"
                startIcon={<LoginRounded />}
              >
                ไปหน้าเข้าสู่ระบบ
              </Button>
            ) : (
              <Button
                onClick={handleConfirmPurchase}
                variant="contained"
                color="primary"
                disabled={!hasEnoughBalance || submitting}
                startIcon={
                  submitting ? <CircularProgress size={18} color="inherit" /> : <ShoppingCartCheckoutRounded />
                }
              >
                {submitting ? 'กำลังดำเนินการ...' : `ชำระเงิน ฿${plan.price.toLocaleString()}`}
              </Button>
            )}
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
