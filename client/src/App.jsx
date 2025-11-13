import { Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import { Toaster } from "react-hot-toast";
import ProductDetail from "./pages/ProductDetail";
import Checkout from "./pages/Checkout";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import BookList from "./components/BookList";
import Cart from "./pages/Cart";
import CustomerInfo from "./pages/CustomerInfo";
import BookDetail from "./pages/BookDetail";
import WishlistPage from "./pages/WishlistPage";
import ContactPage from "./pages/ContactPage";
import Orderdetail from "./pages/Orderdetail";
import OrderHistory from "./pages/OrderHistory";
import AdminPage from "./pages/AdminPage";
import AddBookAdmin from "./pages/AddBookAdmin";
import AdminOrders from "./pages/AdminOrders";
import Blog from "./pages/Blog";
import Chatbox from "./components/Chatbox";
import FlashSale from "./components/FlashSale";
import FormAddProduct from "./components/FormAddProduct";
import UserForm from "./pages/UserForm";
import CategoryPage from "./pages/CategoryPage";
import SearchPage from "./pages/SearchPage";
import AuthorPage from "./pages/AuthorPage";
import PublisherPage from "./pages/PublisherPage";
import ProfilePage from "./pages/ProfilePage";
import PaymentPage from "./pages/PaymentPage";
import PolicyPage from "./pages/PolicyPage";
import CartPage from "./pages/CartPage";
import OrderSuccess from "./pages/OrderSuccess";
import PrivateRoute from "./components/PrivateRoute";
import Header from "./components/Header";

import "./App.css";

function App() {
  const location = useLocation();

  // Không hiển thị header ở trang login/register
  const hideHeader = location.pathname === "/login" || location.pathname === "/register";

  return (
    <div className="app">
      {/* Header chỉ hiển thị nếu không phải login/register */}
      {!hideHeader && <Header />}

      <main>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/booklist" element={<BookList />} />
          <Route path="/customerInfo" element={<CustomerInfo />} />
          <Route path="/bookdetail" element={<BookDetail />} />
          <Route path="/flashsale" element={<FlashSale />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/category/:id" element={<CategoryPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/author/:id" element={<AuthorPage />} />
          <Route path="/publisher/:id" element={<PublisherPage />} />
          <Route path="/policy" element={<PolicyPage />} />
          <Route path="/cartpage" element={<CartPage />} />

          {/* Protected routes */}
          <Route
            path="/checkout"
            element={
              <PrivateRoute>
                <Checkout />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <ProfilePage />
              </PrivateRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <PrivateRoute>
                <OrderHistory />
              </PrivateRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <PrivateRoute>
                <Orderdetail />
              </PrivateRoute>
            }
          />
          <Route
            path="/order-success/:orderId"
            element={
              <PrivateRoute>
                <OrderSuccess />
              </PrivateRoute>
            }
          />
          <Route
            path="/payment"
            element={
              <PrivateRoute>
                <PaymentPage />
              </PrivateRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin"
            element={
              <PrivateRoute requiredRole="admin">
                <AdminPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <PrivateRoute requiredRole="admin">
                <AdminOrders />
              </PrivateRoute>
            }
          />
          <Route
            path="/addbookadmin"
            element={
              <PrivateRoute requiredRole="admin">
                <AddBookAdmin />
              </PrivateRoute>
            }
          />
          <Route
            path="/add-product"
            element={
              <PrivateRoute requiredRole="admin">
                <FormAddProduct />
              </PrivateRoute>
            }
          />
          <Route
            path="/add-user"
            element={
              <PrivateRoute requiredRole="admin">
                <UserForm />
              </PrivateRoute>
            }
          />
        </Routes>
      </main>

      {/* Chatbox cố định */}
      <Chatbox onClose={() => {}} />
      <Toaster position="top-right" reverseOrder={false} />
    </div>
  );
}

export default App;
