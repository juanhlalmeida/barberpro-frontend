import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Calendar, Users, UserCheck, Scissors, LogOut, LayoutDashboard, Shield } from 'lucide-react';

const Sidebar = ({ activePage }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isSuperAdmin = user.role === 'superadmin';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', testId: 'menu-dashboard' },
    { icon: Calendar, label: 'Agendamentos', path: '/agendamentos', testId: 'menu-agendamentos' },
    { icon: Users, label: 'Profissionais', path: '/profissionais', testId: 'menu-profissionais' },
    { icon: UserCheck, label: 'Clientes', path: '/clientes', testId: 'menu-clientes' },
    { icon: Scissors, label: 'Serviços', path: '/servicos', testId: 'menu-servicos' },
  ];

  if (isSuperAdmin) {
    menuItems.unshift({ icon: Shield, label: 'Super Admin', path: '/superadmin', testId: 'menu-superadmin' });
  }

  return (
    <div className="w-64 bg-dark-card h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-6 border-b border-dark-lighter">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Scissors className="text-dark" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-primary">BarberPro</h1>
            <p className="text-xs text-gray-400">Sua barbearia de confiança</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.path;
          return (
            <button
              key={item.path}
              data-testid={item.testId}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-primary text-dark font-semibold'
                  : 'text-gray-300 hover:bg-dark-lighter hover:text-primary'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-dark-lighter">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-dark font-bold">
            {user.nome ? user.nome[0].toUpperCase() : 'U'}
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">{user.nome}</p>
            <p className="text-xs text-gray-400">{user.email}</p>
          </div>
        </div>
        <button
          data-testid="logout-button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-all"
        >
          <LogOut size={18} />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;