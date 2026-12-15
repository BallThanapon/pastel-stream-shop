import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  Chip,
  Stack,
  Button,
  Divider,
  alpha,
  useTheme,
} from '@mui/material';
import {
  CheckCircleOutlineRounded,
  LocalFireDepartmentRounded,
  ShoppingBagRounded,
  AccessTimeRounded,
} from '@mui/icons-material';

export default function ProductCard({ product, onBuyClick }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const defaultPlan =
    product.plans?.find((p) => p.is_popular) || product.plans?.[0] || null;
  const [selectedPlanId, setSelectedPlanId] = useState(defaultPlan ? defaultPlan.id : null);

  const selectedPlan =
    product.plans?.find((p) => p.id === selectedPlanId) || defaultPlan;

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.25s ease, box-shadow 0.25s ease',
        '&:hover': {
          transform: 'translateY(-5px)',
          boxShadow: isDark
            ? `0 16px 36px ${alpha(product.accent_color || '#FF9EBB', 0.18)}`
            : `0 16px 36px ${alpha(product.accent_color || '#E56B8F', 0.2)}`,
        },
      }}
    >
      <Box
        sx={{
          p: 2.5,
          background: isDark
            ? `linear-gradient(135deg, ${alpha(product.accent_color, 0.28)} 0%, ${alpha(
                theme.palette.background.paper,
                0.9
              )} 100%)`
            : `linear-gradient(135deg, ${product.pastel_bg || '#FFE5EC'} 0%, #FFFFFF 100%)`,
          borderBottom: `1px solid ${theme.palette.divider}`,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <Box
          sx={{
            width: 58,
            height: 58,
            borderRadius: '18px',
            backgroundColor: product.accent_color || theme.palette.primary.main,
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '1.25rem',
            flexShrink: 0,
            boxShadow: `0 8px 18px ${alpha(product.accent_color || '#E56B8F', 0.35)}`,
          }}
        >
          {product.logo_text}
        </Box>

        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Chip
            size="small"
            label={product.category_name}
            sx={{
              mb: 0.6,
              height: 22,
              fontSize: '0.72rem',
              backgroundColor: alpha(product.accent_color || theme.palette.primary.main, 0.16),
              color: isDark ? '#FFF' : 'text.primary',
            }}
          />
          <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.25 }} noWrap>
            {product.name}
          </Typography>
        </Box>
      </Box>

      <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 44 }}>
          {product.short_desc}
        </Typography>

        <Stack spacing={0.7} sx={{ mb: 2.2 }}>
          {(product.features || []).slice(0, 3).map((feat, idx) => (
            <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CheckCircleOutlineRounded
                sx={{ fontSize: 17, color: product.accent_color || 'primary.main' }}
              />
              <Typography variant="caption" sx={{ fontSize: '0.82rem' }}>
                {feat}
              </Typography>
            </Box>
          ))}
        </Stack>

        <Divider sx={{ mb: 2 }} />

        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7, mb: 1.2 }}>
            <AccessTimeRounded sx={{ fontSize: 17, color: 'secondary.main' }} />
            <Typography variant="subtitle2" fontWeight={700}>
              เลือกแพ็กเกจจำนวนวัน:
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 1,
            }}
          >
            {(product.plans || []).map((plan) => {
              const active = selectedPlan && selectedPlan.id === plan.id;
              return (
                <Box
                  key={plan.id}
                  onClick={() => setSelectedPlanId(plan.id)}
                  sx={{
                    p: 1.2,
                    borderRadius: 3,
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'all 0.18s ease',
                    border: active
                      ? `2px solid ${product.accent_color || theme.palette.primary.main}`
                      : `1px solid ${theme.palette.divider}`,
                    backgroundColor: active
                      ? alpha(product.accent_color || theme.palette.primary.main, isDark ? 0.2 : 0.1)
                      : alpha(theme.palette.background.default, 0.5),
                    '&:hover': {
                      borderColor: product.accent_color || theme.palette.primary.main,
                    },
                  }}
                >
                  {plan.is_popular && (
                    <Chip
                      icon={<LocalFireDepartmentRounded sx={{ fontSize: '13px !important' }} />}
                      label="ฮิต"
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: -9,
                        right: 8,
                        height: 19,
                        fontSize: '0.66rem',
                        px: 0.2,
                        backgroundColor: '#FF8FAB',
                        color: '#FFF',
                      }}
                    />
                  )}
                  <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                    {plan.duration_days} วัน
                  </Typography>
                  <Stack direction="row" alignItems="baseline" spacing={0.6} sx={{ mt: 0.3 }}>
                    <Typography
                      variant="subtitle2"
                      fontWeight={800}
                      sx={{ color: product.accent_color || 'primary.main' }}
                    >
                      ฿{plan.price.toLocaleString()}
                    </Typography>
                    {plan.original_price && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ textDecoration: 'line-through', fontSize: '0.7rem' }}
                      >
                        ฿{plan.original_price}
                      </Typography>
                    )}
                  </Stack>
                </Box>
              );
            })}
          </Box>
        </Box>

        <Box sx={{ mt: 'auto', pt: 1 }}>
          {selectedPlan && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 1.5,
                px: 0.5,
              }}
            >
              <Typography variant="caption" color="text.secondary">
                {selectedPlan.plan_name} (คงเหลือ {selectedPlan.stock} สิทธิ์)
              </Typography>
              <Typography variant="h6" fontWeight={800} color="primary.main">
                ฿{selectedPlan.price.toLocaleString()}
              </Typography>
            </Box>
          )}

          <Button
            fullWidth
            variant="contained"
            size="large"
            disabled={!selectedPlan || selectedPlan.stock <= 0}
            startIcon={<ShoppingBagRounded />}
            onClick={() => onBuyClick(product, selectedPlan)}
            sx={{
              backgroundColor: product.accent_color || theme.palette.primary.main,
              color: '#FFFFFF',
              '&:hover': {
                backgroundColor: product.accent_color || theme.palette.primary.dark,
                filter: 'brightness(0.94)',
              },
            }}
          >
            {selectedPlan?.stock > 0
              ? `สั่งซื้อ ${selectedPlan.duration_days} วัน (${selectedPlan.price}฿)`
              : 'สินค้าหมดชั่วคราว'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
