import 'bootstrap/dist/css/bootstrap.min.css';
import { useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  BrowserRouter as Router,
  Routes,
  useLocation,
  useNavigate
} from 'react-router-dom';

import Footer from './components/Footer';
import Navigation from './components/Navigation';


import AboutPage from './pages/AboutPage';
import BookDetailsPage from './pages/BookDetailsPage';
import BrowseBooksPage from './pages/BrowseBooksPage';
import CartPage from './pages/CartPage';
import ContactPage from './pages/ContactPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';


import AdminLayout from './components/AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import AdminMessagesPage from './pages/AdminMessagesPage';
import AdminOrdersPage from './pages/AdminOrdersPage';



function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();

  const [books, setBooks] = useState([]);
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    fetchBooks();
  }, []);

  
  useEffect(() => {
    if (
      user?.role === 'admin' &&
      !location.pathname.startsWith('/admin')
    ) {
      navigate('/admin');
    }
  }, [user, location.pathname, navigate]);

  
  const fetchBooks = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/books');
      const data = await res.json();
      setBooks(data);
    } catch (err) {
      console.error(err);
    }
  };

 
  const addToCart = (book) => {
    const exist = cart.find(item => item.id === book.id);

    if (exist) {
      setCart(
        cart.map(item =>
          item.id === book.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { ...book, quantity: 1 }]);
    }
  };

  const removeFromCart = (id) =>
    setCart(cart.filter(item => item.id !== id));

  const updateQuantity = (id, change) =>
    setCart(
      cart
        .map(item =>
          item.id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter(item => item.quantity > 0)
    );

  const calculateTotal = () =>
    cart.reduce((t, i) => t + i.price * i.quantity, 0).toFixed(2);

  const getCartCount = () =>
    cart.reduce((c, i) => c + i.quantity, 0);


  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    navigate('/');
  };

  const currentUser = user || JSON.parse(localStorage.getItem('user'));

  return (
    <div className="d-flex flex-column min-vh-100">

 
      <Navigation
        cartCount={getCartCount()}
        user={currentUser}
        onLogout={handleLogout}
      />

      <div className="flex-grow-1">
        <Routes>

        
          <Route
            path="/"
            element={<HomePage booksData={books} addToCart={addToCart} />}
          />

          <Route
            path="/browse"
            element={<BrowseBooksPage booksData={books} addToCart={addToCart} />}
          />

          <Route
            path="/details/:id"
            element={<BookDetailsPage books={books} addToCart={addToCart} />}
          />

          <Route
            path="/cart"
            element={
              <CartPage
                cart={cart}
                removeFromCart={removeFromCart}
                updateQuantity={updateQuantity}
                calculateTotal={calculateTotal}
              />
            }
          />

          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          <Route
            path="/login"
            element={
              currentUser
                ? <Navigate to="/" replace />
                : <LoginPage setUser={setUser} />
            }
          />

          <Route
            path="/register"
            element={
              currentUser
                ? <Navigate to="/" replace />
                : <RegisterPage />
            }
          />

         
          <Route
            path="/admin"
            element={
              currentUser?.role === 'admin'
                ? <AdminLayout />
                : <Navigate to="/login" replace />
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="messages" element={<AdminMessagesPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
          </Route>
          


        </Routes>
      </div>

     
      <Footer />
    </div>
  );
}


export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
