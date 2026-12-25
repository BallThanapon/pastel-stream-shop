import React, { useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import {
  AppBar,
  Toolbar,
  Container,
  Box,
  Typography,
  Button,
  IconButton,
  Chip,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Tooltip,
  Avatar,
  alpha,
  useTheme,
} from '@mui/material';
import {
  DarkModeRounded,
  LightModeRounded,
  AccountBalanceWalletRounded,
  ReceiptLongRounded,
  StorefrontRounded,
  LogoutRounded,
  LoginRounded,
  PersonAddAltRounded,
  MenuRounded,
  PlayArrowRounded,
  AdminPanelSettingsRounded,
} from '@mui/icons-material';
import { useThemeMode } from '../contexts/ThemeModeContext';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const theme = useTheme();
  const router = useRouter();
  const { mode, toggleColorMode } = useThemeMode();
  const { user, isAuthenticated, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = [
    { label: 'เลือกซื้อแอปสตรีม', href: '/', icon: <StorefrontRounded fontSize="small" /> },
    ...(isAuthenticated
      ? [
          { label: 'เติมเงินเข้ากระเป๋า', href: '/topup', icon: <AccountBalanceWalletRounded fontSize="small" /> },
          { label: 'ประวัติการซื้อ & รหัสที่ได้', href: '/orders', icon: <ReceiptLongRounded fontSize="small" /> },
        ]
      : []),
    ...(user?.role === 'admin'
      ? [{ label: 'จัดการระบบ', href: '/admin', icon: <AdminPanelSettingsRounded fontSize="small" /> }]
      : []),
  ];

  const handleLogout = () => {
    logout();
    setDrawerOpen(false);
    router.push('/');
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          backdropFilter: 'blur(16px)',
          backgroundColor: alpha(theme.palette.background.paper, 0.82),
          borderBottom: `1px solid ${theme.palette.divider}`,
          color: theme.palette.text.primary,
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: { xs: 68, md: 76 }, gap: 1.5 }}>
            <IconButton
              onClick={() => setDrawerOpen(true)}
              sx={{ display: { xs: 'inline-flex', md: 'none' } }}
              aria-label="เปิดเมนู"
            >
              <MenuRounded />
            </IconButton>

            <Box
              component={NextLink}
              href="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.2,
                textDecoration: 'none',
                color: 'inherit',
                mr: 2,
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '13px',
                  background: 'linear-gradient(135deg, #FF8FAB 0%, #9B7EDE 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFF',
                  boxShadow: '0 6px 16px rgba(229, 107, 143, 0.3)',
                }}
              >
                <PlayArrowRounded />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
                  PastelStream
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                  แอปสตรีมพรีเมียม ส่งไวอัตโนมัติ
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1, flexGrow: 1 }}>
              {navItems.map((item) => {
                const active = router.pathname === item.href;
                return (
                  <Button
                    key={item.href}
                    component={NextLink}
                    href={item.href}
                    startIcon={item.icon}
                    sx={{
                      color: active ? 'primary.main' : 'text.primary',
                      backgroundColor: active ? alpha(theme.palette.primary.main, 0.12) : 'transparent',
                      fontWeight: active ? 700 : 200,
                      fontSize:10,
                      px: 2,
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                      },
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Box>

            <Box sx={{ flexGrow: { xs: 1, md: 0 } }} />

            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.8, sm: 1.2 } }}>
              {isAuthenticated && user && (
                <Chip
                  component={NextLink}
                  href="/topup"
                  clickable
                  icon={<AccountBalanceWalletRounded sx={{ fontSize: 18 }} />}
                  label={`฿${Number(user.balance).toLocaleString('th-TH', { minimumFractionDigits: 2 })}`}
                  sx={{
                    px: 0.6,
                    height: 38,
                    fontSize: '0.92rem',
                    fontWeight: 700,
                    backgroundColor: alpha(theme.palette.success.main, 0.15),
                    color: mode === 'light' ? theme.palette.success.dark : theme.palette.success.main,
                    border: `1px solid ${alpha(theme.palette.success.main, 0.35)}`,
                  }}
                />
              )}

              <Tooltip title={mode === 'light' ? 'สลับเป็นโหมดมืด (Dark Pastel)' : 'สลับเป็นโหมดสว่าง (Light Pastel)'}>
                <IconButton
                  onClick={toggleColorMode}
                  sx={{
                    border: `1px solid ${theme.palette.divider}`,
                    backgroundColor: alpha(theme.palette.secondary.main, 0.08),
                    color: 'secondary.main',
                  }}
                >
                  {mode === 'light' ? <DarkModeRounded fontSize="small" /> : <LightModeRounded fontSize="small" />}
                </IconButton>
              </Tooltip>

              {isAuthenticated && user ? (
                <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1 }}>
                  <Chip
                    avatar={
                      <Avatar sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>
                        {user.username?.charAt(0)?.toUpperCase() || 'U'}
                      </Avatar>
                    }
                    label={user.username}
                    variant="outlined"
                    sx={{ height: 38 }}
                  />
                  <Tooltip title="ออกจากระบบ">
                    <IconButton color="error" onClick={handleLogout}>
                      <LogoutRounded fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              ) : (
                <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 1 }}>
                  <Button
                    component={NextLink}
                    href="/login"
                    variant="outlined"
                    color="secondary"
                    startIcon={<LoginRounded />}
                  >
                    เข้าสู่ระบบ
                  </Button>
                  <Button
                    component={NextLink}
                    href="/register"
                    variant="contained"
                    color="primary"
                    startIcon={<PersonAddAltRounded />}
                  >
                    สมัครสมาชิก
                  </Button>
                </Box>
              )}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: 280, p: 2 } }}
      >
        <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #FF8FAB 0%, #9B7EDE 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFF',
            }}
          >
            <PlayArrowRounded />
          </Box>
          <Box>
            <Typography variant="subtitle1" fontWeight={800}>
              PastelStream
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {isAuthenticated ? `สวัสดี, ${user?.username}` : 'ยินดีต้อนรับ'}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ mb: 1.5 }} />

        <List disablePadding>
          {navItems.map((item) => (
            <ListItem key={item.href} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={NextLink}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                selected={router.pathname === item.href}
                sx={{ borderRadius: 3 }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: 'primary.main' }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Divider sx={{ my: 2 }} />

        {isAuthenticated ? (
          <Button
            fullWidth
            variant="outlined"
            color="error"
            startIcon={<LogoutRounded />}
            onClick={handleLogout}
          >
            ออกจากระบบ
          </Button>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
            <Button
              fullWidth
              component={NextLink}
              href="/login"
              variant="outlined"
              color="secondary"
              onClick={() => setDrawerOpen(false)}
            >
              เข้าสู่ระบบ
            </Button>
            <Button
              fullWidth
              component={NextLink}
              href="/register"
              variant="contained"
              color="primary"
              onClick={() => setDrawerOpen(false)}
            >
              สมัครสมาชิกใหม่
            </Button>
          </Box>
        )}
      </Drawer>
    </>
  );
}
