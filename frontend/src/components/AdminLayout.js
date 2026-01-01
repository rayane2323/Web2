import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div className="container-fluid">
      <div className="row min-vh-100">
        <div className="col-md-2 bg-dark text-white p-3">
          <h4 className="mb-4">Admin Panel</h4>

          <NavLink to="/admin" end className="nav-link text-white mb-2">
             Dashboard
          </NavLink>

          <NavLink to="/admin/messages" className="nav-link text-white mb-2">
          Messages
          </NavLink>

          <NavLink to="/admin/orders" className="nav-link text-white">
             Orders
          </NavLink>
        </div>
        <div className="col-md-10 p-4 bg-light">
          <Outlet />
        </div>

      </div>
    </div>
  );
}
