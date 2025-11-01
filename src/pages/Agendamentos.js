import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Card from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import { Calendar, Plus, Filter, Clock, User, Scissors, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import api from '../api';
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const Agendamentos = () => {
  const navigate = useNavigate();
  const [agendamentos, setAgendamentos] = useState([]);
  const [filteredAgendamentos, setFilteredAgendamentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [profissionais, setProfissionais] = useState([]);
  const [servicos, setServicos] = useState([]);
  
  // Filtros
  const [periodoFilter, setPeriodoFilter] = useState('todos');
  const [statusFilter, setStatusFilter] = useState('todos');
  
  // Form data
  const [formData, setFormData] = useState({
    cliente_nome: '',
    cliente_telefone: '',
    profissional_id: '',
    servico_id: '',
    data: '',
    hora: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [periodoFilter, statusFilter, agendamentos]);

  const fetchData = async () => {
    try {
      const [agendRes, profRes, servRes] = await Promise.all([
        api.get(`/api/agendamentos?barbearia_id=${user.barbearia_id}`),
        api.get(`/api/profissionais?barbearia_id=${user.barbearia_id}`),
        api.get(`/api/servicos?barbearia_id=${user.barbearia_id}`)
      ]);
      
      setAgendamentos(agendRes.data);
      setProfissionais(profRes.data);
      setServicos(servRes.data);
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...agendamentos];

    // Filtro de período
    const now = new Date();
    if (periodoFilter === 'hoje') {
      const start = startOfDay(now);
      const end = endOfDay(now);
      filtered = filtered.filter(ag => {
        const agDate = parseISO(ag.data_hora);
        return agDate >= start && agDate <= end;
      });
    } else if (periodoFilter === 'semana') {
      const start = startOfWeek(now, { locale: ptBR });
      const end = endOfWeek(now, { locale: ptBR });
      filtered = filtered.filter(ag => {
        const agDate = parseISO(ag.data_hora);
        return agDate >= start && agDate <= end;
      });
    }

    // Filtro de status
    if (statusFilter !== 'todos') {
      filtered = filtered.filter(ag => ag.status === statusFilter);
    }

    setFilteredAgendamentos(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const profissional = profissionais.find(p => p.id === formData.profissional_id);
      const servico = servicos.find(s => s.id === formData.servico_id);

      const dataHora = new Date(`${formData.data}T${formData.hora}:00`);

      const agendamentoData = {
        barbearia_id: user.barbearia_id,
        cliente_nome: formData.cliente_nome,
        cliente_telefone: formData.cliente_telefone,
        profissional_id: formData.profissional_id,
        profissional_nome: profissional.nome,
        servico_id: formData.servico_id,
        servico_nome: servico.nome,
        data_hora: dataHora.toISOString(),
        status: 'agendado'
      };

      await api.post('/api/agendamentos', agendamentoData);
      
      setSuccess('Agendamento criado com sucesso e enviado para o sistema de IA!');
      setShowModal(false);
      setFormData({
        cliente_nome: '',
        cliente_telefone: '',
        profissional_id: '',
        servico_id: '',
        data: '',
        hora: ''
      });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao criar agendamento');
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await api.put(`/api/agendamentos/${id}/status?status=${newStatus}`);
      fetchData();
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  const getStatusInfo = (status) => {
    const statusMap = {
      agendado: { label: 'Agendado', icon: Clock, color: 'text-blue-400', bg: 'bg-blue-400' },
      concluido: { label: 'Concluído', icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-400' },
      cancelado: { label: 'Cancelado', icon: XCircle, color: 'text-red-400', bg: 'bg-red-400' }
    };
    return statusMap[status] || statusMap.agendado;
  };

  const stats = {
    total: filteredAgendamentos.length,
    agendados: filteredAgendamentos.filter(a => a.status === 'agendado').length,
    concluidos: filteredAgendamentos.filter(a => a.status === 'concluido').length,
    cancelados: filteredAgendamentos.filter(a => a.status === 'cancelado').length
  };

  if (loading) {
    return (
      <Layout activePage="/agendamentos">
        <div className="flex items-center justify-center h-64">
          <div className="text-primary text-xl">Carregando...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout activePage="/agendamentos">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Agendamentos</h1>
            <p className="text-gray-400">Gerencie todos os horários da barbearia</p>
          </div>
          <Button
            testId="novo-agendamento-button"
            onClick={() => setShowModal(true)}
            className="flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Novo Agendamento</span>
          </Button>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div data-testid="success-message" className="bg-green-600 bg-opacity-20 border border-green-600 text-green-400 px-4 py-3 rounded-lg">
            {success}
          </div>
        )}
        {error && (
          <div data-testid="error-message" className="bg-red-600 bg-opacity-20 border border-red-600 text-red-400 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card testId="stat-total">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total</p>
                <h3 className="text-2xl font-bold text-white mt-1">{stats.total}</h3>
              </div>
              <Calendar className="text-primary" size={32} />
            </div>
          </Card>
          <Card testId="stat-agendados">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Agendados</p>
                <h3 className="text-2xl font-bold text-blue-400 mt-1">{stats.agendados}</h3>
              </div>
              <Clock className="text-blue-400" size={32} />
            </div>
          </Card>
          <Card testId="stat-concluidos">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Concluídos</p>
                <h3 className="text-2xl font-bold text-green-400 mt-1">{stats.concluidos}</h3>
              </div>
              <CheckCircle className="text-green-400" size={32} />
            </div>
          </Card>
          <Card testId="stat-cancelados">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Cancelados</p>
                <h3 className="text-2xl font-bold text-red-400 mt-1">{stats.cancelados}</h3>
              </div>
              <XCircle className="text-red-400" size={32} />
            </div>
          </Card>
        </div>

        {/* Filters */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Período Filter */}
          <Card>
            <div className="flex items-center space-x-3 mb-3">
              <Calendar className="text-primary" size={20} />
              <h3 className="text-lg font-semibold text-white">Período</h3>
            </div>
            <div className="flex space-x-2">
              {['hoje', 'semana', 'todos'].map((periodo) => (
                <button
                  key={periodo}
                  data-testid={`filter-periodo-${periodo}`}
                  onClick={() => setPeriodoFilter(periodo)}
                  className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all ${
                    periodoFilter === periodo
                      ? 'bg-primary text-dark'
                      : 'bg-dark-lighter text-gray-300 hover:bg-dark-card'
                  }`}
                >
                  {periodo === 'hoje' ? 'Hoje' : periodo === 'semana' ? 'Esta Semana' : 'Todos'}
                </button>
              ))}
            </div>
          </Card>

          {/* Status Filter */}
          <Card>
            <div className="flex items-center space-x-3 mb-3">
              <Filter className="text-primary" size={20} />
              <h3 className="text-lg font-semibold text-white">Status</h3>
            </div>
            <div className="flex space-x-2">
              {['todos', 'agendado', 'concluido', 'cancelado'].map((status) => (
                <button
                  key={status}
                  data-testid={`filter-status-${status}`}
                  onClick={() => setStatusFilter(status)}
                  className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all ${
                    statusFilter === status
                      ? 'bg-primary text-dark'
                      : 'bg-dark-lighter text-gray-300 hover:bg-dark-card'
                  }`}
                >
                  {status === 'todos' ? 'Todos' : status === 'agendado' ? 'Agendados' : status === 'concluido' ? 'Concluídos' : 'Cancelados'}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Agendamentos List */}
        <Card>
          <h2 className="text-2xl font-bold text-white mb-4">
            {filteredAgendamentos.length} Agendamento(s)
          </h2>

          {filteredAgendamentos.length === 0 ? (
            <div className="text-center py-16" data-testid="empty-state">
              <Calendar className="mx-auto text-gray-600 mb-4" size={64} />
              <p className="text-gray-400 text-lg">Nenhum agendamento encontrado</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAgendamentos.map((agendamento) => {
                const statusInfo = getStatusInfo(agendamento.status);
                const StatusIcon = statusInfo.icon;
                const agDate = parseISO(agendamento.data_hora);

                return (
                  <div
                    key={agendamento.id}
                    data-testid={`agendamento-${agendamento.id}`}
                    className="bg-dark rounded-lg p-6 border border-dark-lighter hover:border-primary transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 space-y-3">
                        {/* Cliente */}
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-dark font-bold text-lg">
                            {agendamento.cliente_nome[0].toUpperCase()}
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-white">{agendamento.cliente_nome}</h3>
                            <p className="text-gray-400">{agendamento.cliente_telefone}</p>
                          </div>
                        </div>

                        {/* Detalhes */}
                        <div className="grid md:grid-cols-3 gap-4 pl-15">
                          <div className="flex items-center space-x-2">
                            <Scissors className="text-primary" size={18} />
                            <span className="text-gray-300">{agendamento.servico_nome}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <User className="text-primary" size={18} />
                            <span className="text-gray-300">{agendamento.profissional_nome}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="text-primary" size={18} />
                            <span className="text-gray-300">
                              {format(agDate, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Status & Actions */}
                      <div className="flex flex-col items-end space-y-3">
                        <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${statusInfo.color} bg-opacity-20 border border-current`}>
                          <StatusIcon size={18} />
                          <span className="font-semibold">{statusInfo.label}</span>
                        </div>

                        {agendamento.status === 'agendado' && (
                          <div className="flex space-x-2">
                            <button
                              data-testid={`concluir-${agendamento.id}`}
                              onClick={() => updateStatus(agendamento.id, 'concluido')}
                              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all text-sm font-semibold"
                            >
                              Concluir
                            </button>
                            <button
                              data-testid={`cancelar-${agendamento.id}`}
                              onClick={() => updateStatus(agendamento.id, 'cancelado')}
                              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all text-sm font-semibold"
                            >
                              Cancelar
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Modal de Novo Agendamento */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Novo Agendamento" size="lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Nome do Cliente"
              value={formData.cliente_nome}
              onChange={(e) => setFormData({ ...formData, cliente_nome: e.target.value })}
              placeholder="João Silva"
              required
              testId="input-cliente-nome"
            />
            <Input
              label="Telefone"
              value={formData.cliente_telefone}
              onChange={(e) => setFormData({ ...formData, cliente_telefone: e.target.value })}
              placeholder="(11) 99999-9999"
              required
              testId="input-cliente-telefone"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex flex-col space-y-2">
              <label className="text-sm font-semibold text-gray-300">
                Profissional <span className="text-red-500">*</span>
              </label>
              <select
                data-testid="select-profissional"
                value={formData.profissional_id}
                onChange={(e) => setFormData({ ...formData, profissional_id: e.target.value })}
                required
                className="px-4 py-3 bg-dark-card border border-dark-lighter rounded-lg text-white focus:outline-none focus:border-primary transition-all"
              >
                <option value="">Selecione um profissional</option>
                {profissionais.filter(p => p.status === 'ativo').map((prof) => (
                  <option key={prof.id} value={prof.id}>{prof.nome}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col space-y-2">
              <label className="text-sm font-semibold text-gray-300">
                Serviço <span className="text-red-500">*</span>
              </label>
              <select
                data-testid="select-servico"
                value={formData.servico_id}
                onChange={(e) => setFormData({ ...formData, servico_id: e.target.value })}
                required
                className="px-4 py-3 bg-dark-card border border-dark-lighter rounded-lg text-white focus:outline-none focus:border-primary transition-all"
              >
                <option value="">Selecione um serviço</option>
                {servicos.filter(s => s.status === 'ativo').map((serv) => (
                  <option key={serv.id} value={serv.id}>
                    {serv.nome} - R$ {serv.valor.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Data"
              type="date"
              value={formData.data}
              onChange={(e) => setFormData({ ...formData, data: e.target.value })}
              required
              testId="input-data"
            />
            <Input
              label="Hora"
              type="time"
              value={formData.hora}
              onChange={(e) => setFormData({ ...formData, hora: e.target.value })}
              required
              testId="input-hora"
            />
          </div>

          <div className="bg-blue-600 bg-opacity-20 border border-blue-600 text-blue-400 px-4 py-3 rounded-lg flex items-start space-x-3">
            <AlertCircle className="flex-shrink-0 mt-0.5" size={20} />
            <p className="text-sm">
              Este agendamento será automaticamente enviado para o seu sistema de IA para sincronização de horários disponíveis.
            </p>
          </div>

          <div className="flex space-x-4">
            <Button type="submit" testId="submit-agendamento" className="flex-1">
              Criar Agendamento
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowModal(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
};

export default Agendamentos;
