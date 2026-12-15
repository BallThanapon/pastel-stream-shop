import React, { useState, useEffect, useCallback } from 'react';
import NextLink from 'next/link';
import {
  Container,
  Box,
  Typography,
  Grid,
  Chip,
  TextField,
  InputAdornment,
  Paper,
  Stack,
  Button,
  Skeleton,
  Alert,
  alpha,
  useTheme,
} from '@mui/material';
import {
  SearchRounded,
  BoltRounded,
  VerifiedUserRounded,
  SupportAgentRounded,
  CategoryRounded,
  LiveTvRounded,
  HeadphonesRounded,
  AutoAwesomeRounded,
  AccountBalanceWalletRounded,
} from '@mui/icons-material';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import PurchaseDialog from '../components/PurchaseDialog';
import { useAuth } from '../contexts/AuthContext';

const CATEGORY_ICON_MAP = {
  LiveTv: <LiveTvRounded fontSize="small" />,
  Headphones: <HeadphonesRounded fontSize="small" />,
  AutoAwesome: <AutoAwesomeRounded fontSize="small" />,
};

export default function HomePage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { isAuthenticated } = useAuth();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [dialogState, setDialogState] = useState({
    open: false,
    product: null,
    plan: null,
  });

  const fetchCatalog = useCallback(async (catSlug, search) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/catalog', {
        params: {
          category: catSlug !== 'all' ? catSlug : undefined,
          search: search || undefined,
        },
      });
      setCategories(res.data.data.categories || []);
      setProducts(res.data.data.products || []);
    } catch (err) {
      setError('ไม่สามารถดึงรายการสินค้าจากเซิร์ฟเวอร์ได้ กรุณารอสักครู่แล้วรีเฟรชหน้าเว็บ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCatalog(selectedCategory, searchText);
    }, 220);
    return () => clearTimeout(timer);
  }, [selectedCategory, searchText, fetchCatalog]);

  const handleOpenBuyDialog = (product, plan) => {
    setDialogState({ open: true, product, plan });
  };

  const handleCloseBuyDialog = () => {
    setDialogState((prev) => ({ ...prev, open: false }));
  };

  const groupedCategories = categories
    .map((cat) => ({
      ...cat,
      items: products.filter((p) => p.category_id === cat.id),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <Container maxWidth="lg">
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4.5, md: 5.5 },
          mb: 4.5,
          borderRadius: 6,
          position: 'relative',
          overflow: 'hidden',
          background: isDark
            ? 'linear-gradient(135deg, rgba(255, 158, 187, 0.16) 0%, rgba(184, 169, 255, 0.16) 55%, rgba(128, 237, 153, 0.1) 100%)'
            : 'linear-gradient(135deg, #FFE5EC 0%, #EDE7F6 52%, #E0F4FF 100%)',
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={7}>
            <Chip
              label="Pastel Premium Streaming Store"
              color="primary"
              size="small"
              sx={{ mb: 1.8, fontWeight: 700 }}
            />
            <Typography
              variant="h3"
              sx={{
                fontSize: { xs: '1.85rem', sm: '2.35rem', md: '2.7rem' },
                lineHeight: 1.25,
                mb: 1.5,
              }}
            >
              ดูหนัง ฟังเพลงแบบพรีเมียม{' '}
              <Box component="span" sx={{ color: 'primary.main' }}>
                ราคาเบาๆ สบายกระเป๋า
              </Box>
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 3, maxWidth: 580 }}>
              รวมแอปสตรีมชั้นนำ Netflix, YouTube Premium, HBO Max, Disney+ และอีกมากมาย
              เลือกจำนวนวันได้ตามใจ ตัดเงินปุ๊บ รับรหัสเข้าใช้งานปั๊บตลอด 24 ชม.
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button
                href="#catalog-section"
                variant="contained"
                color="primary"
                size="large"
              >
                เลือกดูแพ็กเกจทั้งหมด
              </Button>
              <Button
                component={NextLink}
                href={isAuthenticated ? '/topup' : '/login'}
                variant="outlined"
                color="secondary"
                size="large"
                startIcon={<AccountBalanceWalletRounded />}
              >
                {isAuthenticated ? 'เติมเงินเข้ากระเป๋า' : 'เข้าสู่ระบบ / ทดลองใช้งาน'}
              </Button>
            </Stack>
          </Grid>

          <Grid item xs={12} md={5}>
            <Stack spacing={1.5}>
              {[
                {
                  icon: <BoltRounded color="primary" />,
                  title: 'ส่งรหัสอัตโนมัติทันที',
                  desc: 'ไม่ต้องรอแอดมินตอบแชท กดซื้อแล้วรับอีเมลและพินเข้าดูได้ทันที',
                },
                {
                  icon: <VerifiedUserRounded color="secondary" />,
                  title: 'รับประกันตลอดอายุแพ็กเกจ',
                  desc: 'จอแท้ คมชัดสูงสุด 4K มีปัญหาดูแลเปลี่ยนให้ฟรีตลอดระยะเวลาที่ซื้อ',
                },
                {
                  icon: <SupportAgentRounded color="success" />,
                  title: 'เลือกวันได้อิสระ คุ้มทุกตัวเลือก',
                  desc: 'มีตั้งแต่ทดลอง 7 วัน, รายเดือน 30 วัน 99฿ ไปจนถึง 120 วัน 199฿',
                },
              ].map((badge, i) => (
                <Paper
                  key={i}
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 4,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    backgroundColor: alpha(theme.palette.background.paper, isDark ? 0.65 : 0.85),
                    border: `1px solid ${theme.palette.divider}`,
                  }}
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 3,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                      flexShrink: 0,
                    }}
                  >
                    {badge.icon}
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {badge.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {badge.desc}
                    </Typography>
                  </Box>
                </Paper>
              ))}
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      <Box id="catalog-section" sx={{ mb: 4 }}>
        <Grid container spacing={2} alignItems="center" sx={{ mb: 2.5 }}>
          <Grid item xs={12} md={7}>
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
              <Chip
                icon={<CategoryRounded fontSize="small" />}
                label="ทุกหมวดหมู่"
                clickable
                color={selectedCategory === 'all' ? 'primary' : 'default'}
                variant={selectedCategory === 'all' ? 'filled' : 'outlined'}
                onClick={() => setSelectedCategory('all')}
                sx={{ height: 40, px: 1 }}
              />
              {categories.map((cat) => {
                const active = selectedCategory === cat.slug;
                return (
                  <Chip
                    key={cat.id}
                    icon={CATEGORY_ICON_MAP[cat.icon_name] || <LiveTvRounded fontSize="small" />}
                    label={cat.name}
                    clickable
                    color={active ? 'primary' : 'default'}
                    variant={active ? 'filled' : 'outlined'}
                    onClick={() => setSelectedCategory(cat.slug)}
                    sx={{ height: 40, px: 1 }}
                  />
                );
              })}
            </Stack>
          </Grid>

          <Grid item xs={12} md={5}>
            <TextField
              fullWidth
              size="small"
              placeholder="ค้นหาแอป เช่น Netflix, YouTube, HBO, Disney+..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
        </Grid>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Grid container spacing={3}>
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <Grid item xs={12} sm={6} md={4} key={item}>
                <Skeleton variant="rounded" height={420} sx={{ borderRadius: 5 }} />
              </Grid>
            ))}
          </Grid>
        ) : groupedCategories.length === 0 ? (
          <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 5 }}>
            <Typography variant="h6" gutterBottom>
              ไม่พบรายการแอปสตรีมมิ่งที่ค้นหา
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              ลองเปลี่ยนคำค้นหา หรือเลือกดูจากหมวดหมู่ทั้งหมด
            </Typography>
            <Button
              variant="outlined"
              onClick={() => {
                setSelectedCategory('all');
                setSearchText('');
              }}
            >
              แสดงสินค้าทั้งหมด
            </Button>
          </Paper>
        ) : (
          <Stack spacing={5}>
            {groupedCategories.map((categoryGroup) => (
              <Box key={categoryGroup.id}>
                <Box
                  sx={{
                    mb: 2.5,
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box
                      sx={{
                        width: 14,
                        height: 32,
                        borderRadius: 4,
                        backgroundColor: categoryGroup.badge_color || 'primary.main',
                      }}
                    />
                    <Box>
                      <Typography variant="h5" fontWeight={800}>
                        {categoryGroup.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {categoryGroup.description}
                      </Typography>
                    </Box>
                  </Box>
                  <Chip
                    size="small"
                    label={`${categoryGroup.items.length} บริการ`}
                    variant="outlined"
                  />
                </Box>

                <Grid container spacing={3}>
                  {categoryGroup.items.map((product) => (
                    <Grid item xs={12} sm={6} md={4} key={product.id}>
                      <ProductCard product={product} onBuyClick={handleOpenBuyDialog} />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            ))}
          </Stack>
        )}
      </Box>

      <PurchaseDialog
        open={dialogState.open}
        product={dialogState.product}
        plan={dialogState.plan}
        onClose={handleCloseBuyDialog}
        onPurchaseSuccess={() => fetchCatalog(selectedCategory, searchText)}
      />
    </Container>
  );
}
