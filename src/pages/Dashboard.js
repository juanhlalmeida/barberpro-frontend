import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Card from '../components/Card';
import { Users, Calendar, DollarSign, TrendingUp } from 'lucide-react';
import api from '../api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }

    if (!user.barbearia_id) {
      navigate('/superadmin');
      return;
    }

    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get(`/api/dashboard/stats?barbearia_id=${user.barbearia_id}`);
      setStats(response.data);
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout activePage="/dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="text-primary text-xl">Carregando...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout activePage="/dashboard">
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Dashboard</h1>
          <p className="text-gray-400">Visão geral do seu negócio</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card testId="stat-clientes">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total de Clientes</p>
                <h3 className="text-3xl font-bold text-primary mt-2">{stats?.total_clientes || 0}</h3>
              </div>
              <div className="w-12 h-12 bg-primary bg-opacity-20 rounded-lg flex items-center justify-center">
                <Users className="text-primary" size={24} />
              </div>
            </div>
          </Card>

          <Card testId="stat-agendamentos">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Agendamentos Hoje</p>
                <h3 className="text-3xl font-bold text-primary mt-2">{stats?.agendamentos_hoje || 0}</h3>
              </div>
              <div className="w-12 h-12 bg-primary bg-opacity-20 rounded-lg flex items-center justify-center">
                <Calendar className="text-primary" size={24} />
              </div>
            </div>
          </Card>

          <Card testId="stat-receita">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Receita Total</p>
                <h3 className="text-3xl font-bold text-primary mt-2">
                  R$ {stats?.receita_total?.toFixed(2) || '0.00'}
                </h3>
              </div>
              <div className="w-12 h-12 bg-primary bg-opacity-20 rounded-lg flex items-center justify-center">
                <DollarSign className="text-primary" size={24} />
              </div>
            </div>
          </Card>

          <Card testId="stat-servicos">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Serviços Populares</p>
                <h3 className="text-3xl font-bold text-primary mt-2">{stats?.servicos_populares?.length || 0}</h3>
              </div>
              <div className="w-12 h-12 bg-primary bg-opacity-20 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-primary" size={24} />
              </div>
            </div>
          </Card>
        </div>

        {/* Servicos Populares */}
        {stats?.servicos_populares && stats.servicos_populares.length > 0 && (
          <Card>
            <h2 className="text-2xl font-bold text-white mb-4">Serviços Mais Populares</h2>
            <div className="space-y-3">
              {stats.servicos_populares.map((servico, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-dark rounded-lg"
                  data-testid={`servico-popular-${index}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-dark font-bold">
                      {index + 1}
                    </div>
                    <span className="text-white font-semibold">{servico.nome}</span>
                  </div>
                  <span className="text-primary font-bold">{servico.count} agendamentos</span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;