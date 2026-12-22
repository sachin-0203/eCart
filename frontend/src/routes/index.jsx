import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Outlet,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import AuthModal from "../components/auth/AuthModel";
import AdminLoading from "../features/admin/components/AdminLoading";

import App from "../App";
import Home from "../pages/Home";
import About from "../pages/About";
import Contact from "../pages/Contact";
import InformationPage from "../components/sections/InformationPage";
import { informationPages } from "../data/static/informationPages";
import HomeLiving from "../features/home/HomeLiving";
import MenHomepage from "../features/men/MenHomepage";
import KidsHomepage from "../features/kids/KidsHomepage";
import WomenHomepage from "../features/women/WomenHomepage";
import BeautyHomepage from "../features/beauty/BeautyHomepage";
import DecorationHomepage from "../features/decoration/DecorationHomepage";
import ElectronicHomepage from "../features/electronics/ElectronicHomepage";

import Products from "../pages/product/ProductsPage";
import ProductDetailsPage from "../pages/product/ProductDetailsPage";
import CheckoutPage from "../pages/checkout/CheckoutPage";
import ComingSoonPage from "../pages/ComingSoonPage";
import ProfilePage from "../pages/ProfilePage";
import OrdersPage from "../pages/OrdersPage";

// Admin Pages ------------------------------
import AdminLayout from "../features/admin/AdminLayout";
import ProductManagementPage from "../features/admin/pages/product/ProductManagementPage";
import ProductFormPage from "../features/admin/pages/product/ProductFormPage";
import LeadManagementPage from "../features/admin/pages/lead/LeadManagementPage";
import OrderManagementPage from "../features/admin/pages/order/OrderManagementPage";
import CartManagementPage from "../features/admin/pages/cart/CartManagementPage";
import DashboardPage from "../features/admin/pages/DashboardPage";
import BrandManagementPage from "../features/admin/pages/brand/BrandManagementPage";
import CategoryManagementPage from "../features/admin/pages/category/CategoryManagementPage";
import BannerManagementPage from "../features/admin/pages/banner/BannerManagementPage";

function RequireAdmin() {
  const { accessToken, authLoading, role, user } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <AdminLoading label="Checking your access" />;
  }

  if (!accessToken || !user || role !== "admin") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

function RequireUser() {
  const { accessToken, authLoading, user } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <p role="status" className="text-sm font-medium text-slate-600">
          Checking your account...
        </p>
      </main>
    );
  }

  if (!accessToken || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

function LoginRoute() {
  const { accessToken, role, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = location.state?.from;

  useEffect(() => {
    if (!accessToken || !user) return;

    if (returnTo?.pathname?.startsWith("/admin") && role !== "admin") {
      navigate("/", { replace: true });
      return;
    }

    navigate(returnTo || "/", { replace: true });
  }, [accessToken, navigate, returnTo, role, user]);

  return (
    <AuthModal
      isOpen
      onClose={() => navigate("/", { replace: true })}
    />
  );
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path="/" element={<App />}>
        <Route index element={<Home />} />
        <Route path="login" element={<LoginRoute />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route
          path="/faqs"
          element={<InformationPage page={informationPages.faqs} />}
        />
        <Route
          path="/shipping-policy"
          element={<InformationPage page={informationPages["shipping-policy"]} />}
        />
        <Route
          path="/returns-refunds"
          element={<InformationPage page={informationPages["returns-refunds"]} />}
        />
        <Route
          path="/order-tracking"
          element={<InformationPage page={informationPages["order-tracking"]} />}
        />
        <Route
          path="/terms"
          element={<InformationPage page={informationPages.terms} />}
        />
        <Route
          path="/privacy"
          element={<InformationPage page={informationPages.privacy} />}
        />
        <Route
          path="/careers"
          element={<InformationPage page={informationPages.careers} />}
        />
        <Route path="/shop">
          <Route index element={<Products />} />
          <Route path="products" element={<Products />} />
          <Route path="products-details" element={<ProductDetailsPage />} />
          <Route path="men" element={<MenHomepage />} />
          <Route path="women" element={<WomenHomepage />} />
          <Route path="kids" element={<KidsHomepage />} />
          <Route path="home-living" element={<HomeLiving />} />
          <Route path="beauty" element={<BeautyHomepage />} />
          <Route path="electronics" element={<ElectronicHomepage />} />
          <Route path="decoration" element={<DecorationHomepage />} />
        </Route>
        <Route path="profile" element={<ProfilePage />} />
        <Route element={<RequireUser />}>
          <Route path="orders" element={<OrdersPage />} />
        </Route>
        <Route path="coming-soon" element={<ComingSoonPage />} />
      </Route>

      <Route element={<RequireUser />}>
        <Route path="/checkout" element={<CheckoutPage />}>
          <Route path="cart" />
          <Route path="address" />
          <Route path="payment" />
        </Route>
        <Route
          path="/cart"
          element={<Navigate to="/checkout/cart" replace />}
        />
      </Route>

      <Route element={<RequireAdmin />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="products" element={<ProductManagementPage />} />
          <Route path="products/new" element={<ProductFormPage />} />
          <Route path="products/:productId/edit" element={<ProductFormPage />} />
          <Route path="categories" element={<CategoryManagementPage />} />
          <Route path="brands" element={<BrandManagementPage />} />
          <Route path="banners" element={<BannerManagementPage />} />
          <Route path="leads" element={<LeadManagementPage />} />
          <Route path="orders" element={<OrderManagementPage />} />
          <Route path="carts" element={<CartManagementPage />} />
        </Route>
      </Route>
    </>,
  ),
);

export default router;
