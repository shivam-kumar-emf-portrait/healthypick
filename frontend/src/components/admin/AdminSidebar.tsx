import Link from 'next/link';
import { Home, Package, Tags, Users, Settings, LogOut } from 'lucide-react';

export default function AdminSidebar() {
  return (
    <aside className="w-64 bg-white border-r h-screen fixed left-0 top-0 flex flex-col shadow-sm">
      <div className="p-6 border-b">
        <h2 className="text-2xl font-bold text-green-600">HealthyPick</h2>
        <p className="text-sm text-gray-500">Admin Portal</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        <Link href="/admin" className="flex items-center space-x-3 text-gray-700 p-3 rounded-lg hover:bg-green-50 hover:text-green-600 transition-colors">
          <Home size={20} />
          <span className="font-medium">Dashboard</span>
        </Link>
        <Link href="/admin/products" className="flex items-center space-x-3 text-gray-700 p-3 rounded-lg hover:bg-green-50 hover:text-green-600 transition-colors">
          <Package size={20} />
          <span className="font-medium">Products</span>
        </Link>
        <Link href="/admin/categories" className="flex items-center space-x-3 text-gray-700 p-3 rounded-lg hover:bg-green-50 hover:text-green-600 transition-colors">
          <Tags size={20} />
          <span className="font-medium">Categories</span>
        </Link>
        <Link href="/admin/users" className="flex items-center space-x-3 text-gray-700 p-3 rounded-lg hover:bg-green-50 hover:text-green-600 transition-colors">
          <Users size={20} />
          <span className="font-medium">Users</span>
        </Link>
      </nav>

      <div className="p-4 border-t">
        <button className="flex items-center space-x-3 text-red-600 w-full p-3 rounded-lg hover:bg-red-50 transition-colors">
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
