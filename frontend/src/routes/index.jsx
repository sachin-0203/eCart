import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Outlet,
  Route,
  useNavigate,
} from "react-router-dom";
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
import CartPage from "../pages/cart/CartPage";
import ComingSoonPage from "../pages/ComingSoonPage";
import ProfilePage from "../pages/ProfilePage";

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

function RequireAdmin() {
  const { accessToken, authLoading, role, user } = useAuth();

  if (authLoading) {
    return <AdminLoading label="Checking your access" />;
  }

  if (!accessToken || !user || role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function LoginRoute() {
  const navigate = useNavigate();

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
        <Route path="cart" element={<CartPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="coming-soon" element={<ComingSoonPage />} />
      </Route>

      <Route element={<RequireAdmin />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="products" element={<ProductManagementPage />} />
          <Route path="products/new" element={<ProductFormPage />} />
          <Route path="products/:productId/edit" element={<ProductFormPage />} />
          <Route path="categories" element={<CategoryManagementPage />} />
          <Route path="brands" element={<BrandManagementPage />} />
          <Route path="leads" element={<LeadManagementPage />} />
          <Route path="orders" element={<OrderManagementPage />} />
          <Route path="carts" element={<CartManagementPage />} />
        </Route>
      </Route>
    </>,
  ),
);

export default router;
