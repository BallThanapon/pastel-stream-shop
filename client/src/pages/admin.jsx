import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  AddRounded,
  DeleteOutlineRounded,
  EditRounded,
  PeopleRounded,
  RefreshRounded,
  StorefrontRounded,
  TrendingUpRounded,
  WalletRounded,
} from "@mui/icons-material";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";

const money = (value) =>
  `฿${Number(value || 0).toLocaleString("th-TH", { minimumFractionDigits: 2 })}`;
const date = (value) => (value ? new Date(value).toLocaleString("th-TH") : "-");
const blankCategory = {
  name: "",
  slug: "",
  description: "",
  icon_name: "LiveTv",
  badge_color: "#FFB5C2",
  sort_order: 0,
};
const blankProduct = {
  category_id: "",
  name: "",
  slug: "",
  short_desc: "",
  description: "",
  accent_color: "#E56B81",
  pastel_bg: "#FFE5EC",
  logo_text: "VIP",
  features: [],
  is_active: true,
};
const blankPlan = {
  product_id: "",
  plan_name: "",
  duration_days: 30,
  price: 0,
  original_price: "",
  stock: 0,
  is_popular: false,
};

function Metric({ title, value, icon, color = "primary.main" }) {
  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Box>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
            <Typography variant="h5" fontWeight={800}>
              {value}
            </Typography>
          </Box>
          <Box sx={{ color, display: "flex" }}>{icon}</Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

function CatalogDialog({ dialog, categories, products, onClose, onSaved }) {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (dialog)
      setForm(
        dialog.item
          ? { ...dialog.item, features: dialog.item.features || [] }
          : dialog.type === "category"
            ? blankCategory
            : dialog.type === "product"
              ? blankProduct
              : blankPlan,
      );
  }, [dialog]);
  if (!dialog) return null;
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const submit = async () => {
    setSaving(true);
    try {
      const base =
        dialog.type === "category"
          ? "categories"
          : dialog.type === "product"
            ? "products"
            : "plans";
      const payload = {
        ...form,
        features: Array.isArray(form.features)
          ? form.features
          : String(form.features).split("\n").filter(Boolean),
      };
      await api[dialog.item ? "put" : "post"](
        `/admin/${base}${dialog.item ? `/${dialog.item.id}` : ""}`,
        payload,
      );
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };
  const title = dialog.item ? "แก้ไข" : "เพิ่ม";
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {title}
        {dialog.type === "category"
          ? "หมวดหมู่"
          : dialog.type === "product"
            ? "สินค้า"
            : "แพ็กเกจ"}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {dialog.type === "category" && (
            <>
              <TextField
                label="ชื่อหมวดหมู่"
                value={form.name || ""}
                onChange={(e) => set("name", e.target.value)}
                required
              />
              <TextField
                label="Slug"
                value={form.slug || ""}
                onChange={(e) => set("slug", e.target.value)}
                required
              />
              <TextField
                label="คำอธิบาย"
                multiline
                minRows={2}
                value={form.description || ""}
                onChange={(e) => set("description", e.target.value)}
              />
              <Stack direction="row" spacing={2}>
                <TextField
                  label="Icon name"
                  value={form.icon_name || ""}
                  onChange={(e) => set("icon_name", e.target.value)}
                  fullWidth
                />
                <TextField
                  label="สี badge"
                  value={form.badge_color || ""}
                  onChange={(e) => set("badge_color", e.target.value)}
                  fullWidth
                />
                <TextField
                  label="ลำดับ"
                  type="number"
                  value={form.sort_order ?? 0}
                  onChange={(e) => set("sort_order", e.target.value)}
                  sx={{ width: 120 }}
                />
              </Stack>
            </>
          )}
          {dialog.type === "product" && (
            <>
              <TextField
                select
                label="หมวดหมู่"
                value={form.category_id || ""}
                onChange={(e) => set("category_id", e.target.value)}
                required
              >
                {categories.map((x) => (
                  <MenuItem key={x.id} value={x.id}>
                    {x.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="ชื่อสินค้า"
                value={form.name || ""}
                onChange={(e) => set("name", e.target.value)}
                required
              />
              <TextField
                label="Slug"
                value={form.slug || ""}
                onChange={(e) => set("slug", e.target.value)}
                required
              />
              <TextField
                label="คำอธิบายสั้น"
                value={form.short_desc || ""}
                onChange={(e) => set("short_desc", e.target.value)}
                required
              />
              <TextField
                label="รายละเอียด"
                multiline
                minRows={2}
                value={form.description || ""}
                onChange={(e) => set("description", e.target.value)}
              />
              <TextField
                label="คุณสมบัติ (หนึ่งบรรทัดต่อหนึ่งข้อ)"
                multiline
                minRows={3}
                value={
                  Array.isArray(form.features)
                    ? form.features.join("\n")
                    : form.features || ""
                }
                onChange={(e) => set("features", e.target.value)}
              />
              <Stack direction="row" spacing={2}>
                <TextField
                  label="สีหลัก"
                  value={form.accent_color || ""}
                  onChange={(e) => set("accent_color", e.target.value)}
                  fullWidth
                />
                <TextField
                  label="สีพื้น"
                  value={form.pastel_bg || ""}
                  onChange={(e) => set("pastel_bg", e.target.value)}
                  fullWidth
                />
                <TextField
                  label="Logo"
                  value={form.logo_text || ""}
                  onChange={(e) => set("logo_text", e.target.value)}
                  sx={{ width: 110 }}
                />
              </Stack>
              <TextField
                select
                label="สถานะ"
                value={form.is_active ? "1" : "0"}
                onChange={(e) => set("is_active", e.target.value === "1")}
              >
                <MenuItem value="1">เปิดขาย</MenuItem>
                <MenuItem value="0">ปิดขาย</MenuItem>
              </TextField>
            </>
          )}
          {dialog.type === "plan" && (
            <>
              <TextField
                select
                label="สินค้า"
                value={form.product_id || ""}
                onChange={(e) => set("product_id", e.target.value)}
                required
              >
                {products.map((x) => (
                  <MenuItem key={x.id} value={x.id}>
                    {x.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="ชื่อแพ็กเกจ"
                value={form.plan_name || ""}
                onChange={(e) => set("plan_name", e.target.value)}
                required
              />
              <Stack direction="row" spacing={2}>
                <TextField
                  label="จำนวนวัน"
                  type="number"
                  value={form.duration_days ?? ""}
                  onChange={(e) => set("duration_days", e.target.value)}
                  fullWidth
                />
                <TextField
                  label="ราคา"
                  type="number"
                  value={form.price ?? ""}
                  onChange={(e) => set("price", e.target.value)}
                  fullWidth
                />
                <TextField
                  label="ราคาเดิม"
                  type="number"
                  value={form.original_price ?? ""}
                  onChange={(e) => set("original_price", e.target.value)}
                  fullWidth
                />
                <TextField
                  label="สต็อก"
                  type="number"
                  value={form.stock ?? ""}
                  onChange={(e) => set("stock", e.target.value)}
                  fullWidth
                />
              </Stack>
              <TextField
                select
                label="แพ็กเกจแนะนำ"
                value={form.is_popular ? "1" : "0"}
                onChange={(e) => set("is_popular", e.target.value === "1")}
              >
                <MenuItem value="0">ไม่ใช่</MenuItem>
                <MenuItem value="1">ใช่</MenuItem>
              </TextField>
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>ยกเลิก</Button>
        <Button variant="contained" onClick={submit} disabled={saving}>
          {saving ? "กำลังบันทึก..." : "บันทึก"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState(0);
  const [dashboard, setDashboard] = useState(null);
  const [catalog, setCatalog] = useState({
    categories: [],
    products: [],
    plans: [],
  });
  const [customerData, setCustomerData] = useState({
    customers: [],
    transactions: [],
    orders: [],
  });
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [dialog, setDialog] = useState(null);
  const [adminDialog, setAdminDialog] = useState(null);
  const [adminForm, setAdminForm] = useState({});
  const [expenseDialog, setExpenseDialog] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    description: "",
    amount: "",
    expense_date: new Date().toISOString().slice(0, 10),
  });
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [d, c, u, a] = await Promise.all([
        api.get("/admin/dashboard"),
        api.get("/admin/catalog"),
        api.get("/admin/customers"),
        api.get("/admin/admins"),
      ]);
      setDashboard(d.data.data);
      setCatalog(c.data.data);
      setCustomerData(u.data.data);
      setAdmins(a.data.data || []);
    } catch (err) {
      console.log(err);

      setMessage(
        err.response?.data?.message || "ไม่สามารถโหลดข้อมูลผู้ดูแลได้",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    if (!authLoading && user?.role !== "admin") router.replace("/");
    else if (user?.role === "admin") load();
  }, [authLoading, user, router, load]);
  const remove = async (entity, id) => {
    if (!window.confirm("ยืนยันการลบข้อมูลนี้?")) return;
    try {
      await api.delete(`/admin/${entity}/${id}`);
      setMessage("ลบข้อมูลแล้ว");
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || "ลบข้อมูลไม่สำเร็จ");
    }
  };
  const saveAdmin = async () => {
    try {
      await api[adminDialog.item ? "put" : "post"](
        `/admin/admins${adminDialog.item ? `/${adminDialog.item.id}` : ""}`,
        adminForm,
      );
      setAdminDialog(null);
      setMessage("บันทึกผู้ดูแลแล้ว");
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || "บันทึกไม่สำเร็จ");
    }
  };
  const saveExpense = async () => {
    try {
      await api.post("/admin/expenses", expenseForm);
      setExpenseDialog(false);
      setExpenseForm({
        description: "",
        amount: "",
        expense_date: new Date().toISOString().slice(0, 10),
      });
      setMessage("บันทึกรายจ่ายแล้ว");
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || "บันทึกรายจ่ายไม่สำเร็จ");
    }
  };
  const best = useMemo(() => dashboard?.bestSellers || [], [dashboard]);
  if (authLoading || !user || user.role !== "admin" || loading)
    return (
      <Container sx={{ py: 10, textAlign: "center" }}>
        <CircularProgress />
      </Container>
    );
  return (
    <Container maxWidth="xl">
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ sm: "center" }}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Admin Console
          </Typography>
          <Typography color="text.secondary">
            จัดการร้านค้า ข้อมูลลูกค้า และผู้ดูแลระบบ
          </Typography>
        </Box>
        <Button startIcon={<RefreshRounded />} onClick={load}>
          รีเฟรชข้อมูล
        </Button>
      </Stack>
      {message && (
        <Alert severity="info" onClose={() => setMessage("")} sx={{ mb: 2 }}>
          {message}
        </Alert>
      )}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={tab}
          onChange={(_, value) => setTab(value)}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="Dashboard" />
          <Tab label="หมวดหมู่ / สินค้า / แพ็กเกจ" />
          <Tab label="ลูกค้าและบัญชี" />
          <Tab label="ผู้ดูแลระบบ" />
        </Tabs>
      </Paper>
      {tab === 0 && (
        <>
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Metric
                title="กำไรทั้งหมด"
                value={money(dashboard.summary.revenue-dashboard.summary.expense)}
                icon={<TrendingUpRounded fontSize="large" />}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Metric
                title="รายรับจากคำสั่งซื้อ"
                value={money(dashboard.summary.revenue)}
                icon={<TrendingUpRounded fontSize="large" />}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Metric
                title="รายจ่ายรวม"
                value={money(dashboard.summary.expense)}
                icon={<WalletRounded fontSize="large" />}
                color="error.main"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Metric
                title="คำสั่งซื้อสำเร็จ"
                value={dashboard.summary.orders_count.toLocaleString()}
                icon={<StorefrontRounded fontSize="large" />}
                color="secondary.main"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Metric
                title="ลูกค้าทั้งหมด"
                value={dashboard.summary.customers_count.toLocaleString()}
                icon={<PeopleRounded fontSize="large" />}
                color="info.main"
              />
            </Grid>
          </Grid>
          <Grid container spacing={3}>
            <Grid item xs={12} md={5}>
              <Card>
                <CardContent>
                  <Typography fontWeight={800} sx={{ mb: 2 }}>
                    สินค้าขายดี
                  </Typography>
                  {best.map((x, i) => (
                    <Stack
                      key={x.id}
                      direction="row"
                      justifyContent="space-between"
                      sx={{
                        py: 1,
                        borderBottom: "1px solid",
                        borderColor: "divider",
                      }}
                    >
                      <Typography>
                        {i + 1}. {x.name}
                      </Typography>
                      <Typography fontWeight={700}>
                        {x.sold_count} รายการ · {money(x.revenue)}
                      </Typography>
                    </Stack>
                  ))}
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={7}>
              <Card>
                <CardContent>
                  <Typography fontWeight={800} sx={{ mb: 1 }}>
                    คำสั่งซื้อล่าสุด
                  </Typography>
                  <DataTable
                    heads={["เลขที่", "ลูกค้า", "สินค้า", "ยอดเงิน", "เวลา"]}
                    rows={dashboard.recentOrders}
                    cells={(x) => [
                      x.order_no,
                      x.username,
                      x.product_name,
                      money(x.price),
                      date(x.created_at),
                    ]}
                  />
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ mb: 1 }}
                  >
                    <Typography fontWeight={800}>บันทึกรายจ่าย</Typography>
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<AddRounded />}
                      onClick={() => setExpenseDialog(true)}
                    >
                      เพิ่มรายจ่าย
                    </Button>
                  </Stack>
                  <DataTable
                    heads={["รายการ", "จำนวน", "วันที่"]}
                    rows={dashboard.expenses || []}
                    cells={(x) => [
                      x.description,
                      money(x.amount),
                      date(x.expense_date),
                    ]}
                  />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
      {tab === 1 && (
        <CatalogManager
          catalog={catalog}
          setDialog={setDialog}
          remove={remove}
        />
      )}
      {tab === 2 && <CustomerManager data={customerData} />}
      {tab === 3 && (
        <>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => {
              setAdminForm({ username: "", email: "", password: "" });
              setAdminDialog({});
            }}
            sx={{ mb: 2 }}
          >
            เพิ่ม Admin
          </Button>
          <Card>
            <CardContent>
              <DataTable
                heads={["ชื่อ", "อีเมล", "สร้างเมื่อ", ""]}
                rows={admins}
                cells={(x) => [
                  x.username,
                  x.email,
                  date(x.created_at),
                  <Stack direction="row" key="actions">
                    <IconButton
                      onClick={() => {
                        setAdminForm({
                          username: x.username,
                          email: x.email,
                          password: "",
                        });
                        setAdminDialog({ item: x });
                      }}
                    >
                      <EditRounded />
                    </IconButton>
                    <IconButton
                      color="error"
                      disabled={x.id === user.id}
                      onClick={() => remove("admins", x.id)}
                    >
                      <DeleteOutlineRounded />
                    </IconButton>
                  </Stack>,
                ]}
              />
            </CardContent>
          </Card>
        </>
      )}
      <CatalogDialog
        dialog={dialog}
        categories={catalog.categories}
        products={catalog.products}
        onClose={() => setDialog(null)}
        onSaved={() => {
          setMessage("บันทึกข้อมูลแล้ว");
          load();
        }}
      />
      {adminDialog && (
        <Dialog
          open
          onClose={() => setAdminDialog(null)}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle>
            {adminDialog.item ? "แก้ไข Admin" : "เพิ่ม Admin"}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                label="ชื่อ"
                value={adminForm.username || ""}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, username: e.target.value })
                }
              />
              <TextField
                label="อีเมล"
                value={adminForm.email || ""}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, email: e.target.value })
                }
              />
              <TextField
                label={
                  adminDialog.item
                    ? "รหัสผ่านใหม่ (เว้นว่างหากไม่เปลี่ยน)"
                    : "รหัสผ่าน"
                }
                type="password"
                value={adminForm.password || ""}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, password: e.target.value })
                }
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAdminDialog(null)}>ยกเลิก</Button>
            <Button variant="contained" onClick={saveAdmin}>
              บันทึก
            </Button>
          </DialogActions>
        </Dialog>
      )}
      {expenseDialog && (
        <Dialog
          open
          onClose={() => setExpenseDialog(false)}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle>เพิ่มรายจ่าย</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                label="รายละเอียด"
                value={expenseForm.description}
                onChange={(e) =>
                  setExpenseForm({
                    ...expenseForm,
                    description: e.target.value,
                  })
                }
              />
              <TextField
                label="จำนวนเงิน"
                type="number"
                value={expenseForm.amount}
                onChange={(e) =>
                  setExpenseForm({ ...expenseForm, amount: e.target.value })
                }
              />
              <TextField
                label="วันที่"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={expenseForm.expense_date}
                onChange={(e) =>
                  setExpenseForm({
                    ...expenseForm,
                    expense_date: e.target.value,
                  })
                }
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setExpenseDialog(false)}>ยกเลิก</Button>
            <Button variant="contained" onClick={saveExpense}>
              บันทึก
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Container>
  );
}

function DataTable({ heads, rows, cells }) {
  return (
    <Box sx={{ overflowX: "auto" }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            {heads.map((h) => (
              <TableCell key={h}>{h}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.length ? (
            rows.map((row) => (
              <TableRow key={row.id}>
                {cells(row).map((cell, i) => (
                  <TableCell key={i}>{cell}</TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={heads.length} align="center">
                ไม่มีข้อมูล
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Box>
  );
}
function CatalogManager({ catalog, setDialog, remove }) {
  return (
    <Stack spacing={3}>
      {[
        ["category", "หมวดหมู่", catalog.categories, ["ชื่อ", "Slug", "ลำดับ"]],
        ["product", "สินค้า", catalog.products, ["ชื่อ", "หมวดหมู่", "สถานะ"]],
        [
          "plan",
          "แพ็กเกจ",
          catalog.plans,
          ["แพ็กเกจ", "สินค้า", "ราคา / สต็อก"],
        ],
      ].map(([type, title, rows, heads]) => (
        <Card key={type}>
          <CardContent>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 1 }}
            >
              <Typography variant="h6" fontWeight={800}>
                {title}
              </Typography>
              <Button
                size="small"
                variant="contained"
                startIcon={<AddRounded />}
                onClick={() => setDialog({ type })}
              >
                เพิ่ม
              </Button>
            </Stack>
            <DataTable
              heads={[...heads, ""]}
              rows={rows}
              cells={(x) => {
                const p = catalog.products.find((p) => p.id === x.product_id);
                const cat = catalog.categories.find(
                  (c) => c.id === x.category_id,
                );
                const view =
                  type === "category"
                    ? [x.name, x.slug, x.sort_order]
                    : type === "product"
                      ? [
                          x.name,
                          x.category_name || cat?.name,
                          x.is_active ? (
                            <Chip
                              label="เปิดขาย"
                              size="small"
                              color="success"
                            />
                          ) : (
                            <Chip label="ปิด" size="small" />
                          ),
                        ]
                      : [
                          x.plan_name,
                          p?.name,
                          `${money(x.price)} / ${x.stock}`,
                        ];
                return [
                  ...view,
                  <Stack direction="row" key="a">
                    <IconButton onClick={() => setDialog({ type, item: x })}>
                      <EditRounded />
                    </IconButton>
                    <IconButton
                      color="error"
                      onClick={() => remove(`${type}s`, x.id)}
                    >
                      <DeleteOutlineRounded />
                    </IconButton>
                  </Stack>,
                ];
              }}
            />
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}
function CustomerManager({ data }) {
  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={800} sx={{ mb: 1 }}>
            ลูกค้า
          </Typography>
          <DataTable
            heads={[
              "ชื่อ / อีเมล",
              "คงเหลือ",
              "จำนวนซื้อ",
              "ยอดใช้จ่าย",
              "สมัครเมื่อ",
            ]}
            rows={data.customers}
            cells={(x) => [
              <Box key="u">
                <Typography>{x.username}</Typography>
                <Typography variant="caption">{x.email}</Typography>
              </Box>,
              money(x.balance),
              x.orders_count,
              money(x.spent),
              date(x.created_at),
            ]}
          />
        </CardContent>
      </Card>
      <Grid container spacing={3}>
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography fontWeight={800} sx={{ mb: 1 }}>
                รายการเติมเงินล่าสุด
              </Typography>
              <DataTable
                heads={["ลูกค้า", "จำนวน", "ช่องทาง", "เวลา"]}
                rows={data.transactions}
                cells={(x) => [
                  x.username,
                  money(x.amount),
                  x.method,
                  date(x.created_at),
                ]}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography fontWeight={800} sx={{ mb: 1 }}>
                คำสั่งซื้อล่าสุด
              </Typography>
              <DataTable
                heads={["ลูกค้า", "สินค้า", "ยอดเงิน", "เวลา"]}
                rows={data.orders}
                cells={(x) => [
                  x.username,
                  x.product_name,
                  money(x.price),
                  date(x.created_at),
                ]}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}
