
import { Link, useLocation, useNavigate } from "react-router-dom";


export default function Navigation({ cartCount, user, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPage = location.pathname;

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
      <div className="container">
        
        <Link className="navbar-brand fw-bold" to="/">
          📚 BookStore
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">

            <li className="nav-item">
              <Link
                className={`nav-link ${currentPage === '/' ? 'active' : ''}`}
                to="/"
              >
                Home
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className={`nav-link ${currentPage === '/browse' ? 'active' : ''}`}
                to="/browse"
              >
                Browse Books
              </Link>
            </li>

            {user && user.role === 'admin' && (
              <li className="nav-item">
                <Link
                  className={`nav-link ${currentPage === '/admin' ? 'active' : ''}`}
                  to="/admin"
                >
                  Admin Panel
                </Link>
              </li>
            )}

            <li className="nav-item">
              <Link
                className={`nav-link ${currentPage === '/about' ? 'active' : ''}`}
                to="/about"
              >
                About
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className={`nav-link ${currentPage === '/contact' ? 'active' : ''}`}
                to="/contact"
              >
                Contact
              </Link>
            </li>

            <li className="nav-item position-relative">
              <Link
                className={`nav-link ${currentPage === '/cart' ? 'active' : ''}`}
                to="/cart"
              >
                🛒 Cart
                {cartCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {cartCount}
                  </span>
                )}
              </Link>
            </li>

            {user ? (
              <li className="nav-item dropdown">
                <button
                  className="nav-link dropdown-toggle btn btn-link"
                  id="userDropdown"
                  data-bs-toggle="dropdown"
                  type="button"
                >
                  👤 {user.username}
                </button>

                <ul className="dropdown-menu dropdown-menu-end">
                  <li>
                    <button
                      className="dropdown-item"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </li>
                </ul>
              </li>
            ) : (
              <li className="nav-item">
                <Link
                  className={`nav-link ${currentPage === '/login' ? 'active' : ''}`}
                  to="/login"
                >
                  Login
                </Link>
              </li>
            )}

          </ul>
        </div>
      </div>
    </nav>
  );
}
