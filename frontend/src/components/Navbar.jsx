import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link to="/movies" className="text-2xl font-bold">
            Movie Management
          </Link>

          <div className="flex items-center space-x-4">
            <Link to="/movies" className="hover:text-blue-200 transition">
              Movies
            </Link>
            {isAdmin() && (
              <Link to="/admin" className="hover:text-blue-200 transition">
                Admin Dashboard
              </Link>
            )}
            <div className="flex items-center space-x-2">
              <span className="text-sm">
                {user?.name} ({user?.role?.name})
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
