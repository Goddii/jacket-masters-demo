import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { CartProvider } from './context/CartContext';
import { ProductsProvider } from './context/ProductsContext';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Seller from './pages/Seller';
import Placeholder from './pages/Placeholder';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ProductsProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Products />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order-success" element={<OrderSuccess />} />
              <Route path="/seller" element={<Seller />} />
              <Route
                path="/about"
                element={
                  <Placeholder
                    title="About Us"
                    body="Jacket Masters — premium puffer jackets from Nairobi, Kenya. Made to be seen."
                  />
                }
              />
              <Route
                path="/contact"
                element={
                  <Placeholder
                    title="Contact"
                    body="Reach us for orders, sizing help, and delivery questions."
                  />
                }
              />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </ProductsProvider>
    </MotionConfig>
  );
}