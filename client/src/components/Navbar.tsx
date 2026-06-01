import { Link, useNavigate } from "react-router";
import { authClient } from "../lib/auth-client";

export default function Navbar() {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const role = (session?.user as unknown as { role: string } | undefined)?.role;

  const handleSignOut = async () => {
    await authClient.signOut();
    navigate("/login");
  };

  return (
    <nav className="h-14 border-b border-gray-200 bg-white flex items-center justify-between px-6">
      <div className="flex items-center gap-6">
        <Link to="/" className="font-semibold text-gray-900">
          Helpdesk
        </Link>
        <Link
          to="/"
          className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
        >
          Dashboard
        </Link>
        <Link
          to="/tickets"
          className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
        >
          Tickets
        </Link>
        {role === "admin" && (
          <Link
            to="/admin/users"
            className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            Users
          </Link>
        )}
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-600">{session?.user.name}</span>
        <button
          onClick={handleSignOut}
          className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
        >
          Sign out
        </button>
      </div>
    </nav>
  );
}
