import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Card from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import { Users, Plus, Search, Phone, Clock, Edit, Power } from 'lucide-react';
import api from '../api';

const Profissionais = () => {
  const navigate = useNavigate();
  const [profissionais, setProfissionais] = useState([]);
  const [filteredProfs, setFilteredProfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProf, setEditingProf] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    especialidades: '',
    horario_inicio: '08:00',
    horario_fim: '20:00'
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchProfissionais();
  }, []);

  useEffect(() => {
    const filtered = profissionais.filter(prof => 
      prof.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prof.telefone.includes(searchTerm)
    );
    setFilteredProfs(filtered);
  }, [searchTerm, profissionais]);

  const fetchProfissionais = async () => {
    try {
      const response = await api.get(`/api/profissionais?barbearia_id=${user.barbearia_id}`);
      setProfissionais(response.data);
    } catch (error) {
      console.error('Erro ao buscar profissionais:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const profData = {
        ...formData,
        barbearia_id: user.barbearia_id,
        especialidades: formData.especialidades.split(',').map(e => e.trim()).filter(e => e),
        status: 'ativo'
      };

      if (editingProf) {
        await api.put(`/api/profissionais/${editingProf.id}`, profData);
      } else {
        await api.post('/api/profissionais', profData);
      }

      setShowModal(false);
      resetForm();
      fetchProfissionais();
    } catch (error) {
      console.error('Erro ao salvar profissional:', error);
    }
  };

  const handleEdit = (prof) => {
    setEditingProf(prof);
    setFormData({
      nome: prof.nome,
      telefone: prof.telefone,
      especialidades: prof.especialidades.join(', '),
      horario_inicio: prof.horario_inicio,
      horario_fim: prof.horario_fim
    });
    setShowModal(true);
  };

  const handleToggleStatus = async (id) => {
    try {
      await api.delete(`/api/profissionais/${id}`);
      fetchProfissionais();
    } catch (error) {
      console.error('Erro ao desativar profissional:', error);
    }
  };

  const resetForm = () => {
    setEditingProf(null);
    setFormData({
      nome: '',
      telefone: '',
      especialidades: '',
      horario_inicio: '08:00',
      horario_fim: '20:00'
    });
  };

  if (loading) {
    return (
      <Layout activePage="/profissionais">
        <div className="flex items-center justify-center h-64">
          <div className="text-primary text-xl">Carregando...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout activePage="/profissionais">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Profissionais</h1>
            <p className="text-gray-400">Gerencie os barbeiros da equipe</p>
          </div>
          <Button
            testId="novo-profissional-button"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Novo Profissional</span>
          </Button>
        </div>

        {/* Search */}
        <Card>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              data-testid="search-profissional"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar profissional por nome ou telefone..."
              className="w-full pl-12 pr-4 py-3 bg-dark border border-dark-lighter rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-all"
            />
          </div>
        </Card>

        {/* Stats */}
        <Card testId="profissionais-count">
          <div className="flex items-center space-x-3">
            <Users className="text-primary" size={32} />
            <div>
              <h3 className="text-2xl font-bold text-white">{filteredProfs.length} Profissional(is)</h3>
              <p className="text-gray-400">Ativos na barbearia</p>
            </div>
          </div>
        </Card>

        {/* Profissionais Grid */}
        {filteredProfs.length === 0 ? (
          <Card>
            <div className="text-center py-16" data-testid="empty-state">
              <Users className="mx-auto text-gray-600 mb-4" size={64} />
              <p className="text-gray-400 text-lg">Nenhum profissional encontrado</p>
            </div>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfs.map((prof) => (
              <Card key={prof.id} testId={`profissional-card-${prof.id}`}>
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-dark font-bold text-xl">
                        {prof.nome[0].toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{prof.nome}</h3>
                        <div className="flex items-center space-x-1 text-gray-400 text-sm">
                          <Phone size={14} />
                          <span>{prof.telefone}</span>
                        </div>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      prof.status === 'ativo' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                    }`}>
                      {prof.status === 'ativo' ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>

                  {/* Horário */}
                  <div className="flex items-center space-x-2 text-gray-300">
                    <Clock className="text-primary" size={18} />
                    <span>{prof.horario_inicio} às {prof.horario_fim}</span>
                  </div>

                  {/* Especialidades */}
                  {prof.especialidades && prof.especialidades.length > 0 && (
                    <div>
                      <p className="text-gray-400 text-sm mb-2">Especialidades:</p>
                      <div className="flex flex-wrap gap-2">
                        {prof.especialidades.map((esp, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-primary bg-opacity-20 border border-primary text-primary rounded-full text-xs font-semibold"
                          >
                            {esp}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-dark rounded-lg p-3">
                      <p className="text-gray-400 text-xs mb-1">Total</p>
                      <p className="text-white font-bold text-lg">{prof.total_agendamentos || 0}</p>
                    </div>
                    <div className="bg-dark rounded-lg p-3">
                      <p className="text-gray-400 text-xs mb-1">Concluídos</p>
                      <p className="text-green-400 font-bold text-lg">{prof.agendamentos_concluidos || 0}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2 pt-2">
                    <button
                      data-testid={`editar-prof-${prof.id}`}
                      onClick={() => handleEdit(prof)}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-primary text-dark hover:bg-yellow-600 rounded-lg transition-all font-semibold"
                    >
                      <Edit size={16} />
                      <span>Editar</span>
                    </button>
                    <button
                      data-testid={`desativar-prof-${prof.id}`}
                      onClick={() => handleToggleStatus(prof.id)}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all font-semibold"
                    >
                      <Power size={16} />
                      <span>Desativar</span>
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        title={editingProf ? 'Editar Profissional' : 'Novo Profissional'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Nome"
            value={formData.nome}
            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
            placeholder="João Santos"
            required
            testId="input-nome"
          />

          <Input
            label="Telefone"
            value={formData.telefone}
            onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
            placeholder="(11) 99999-9999"
            required
            testId="input-telefone"
          />

          <Input
            label="Especialidades (separadas por vírgula)"
            value={formData.especialidades}
            onChange={(e) => setFormData({ ...formData, especialidades: e.target.value })}
            placeholder="Corte Moderno, Barba, Degradê"
            testId="input-especialidades"
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Horário Início"
              type="time"
              value={formData.horario_inicio}
              onChange={(e) => setFormData({ ...formData, horario_inicio: e.target.value })}
              required
              testId="input-horario-inicio"
            />

            <Input
              label="Horário Fim"
              type="time"
              value={formData.horario_fim}
              onChange={(e) => setFormData({ ...formData, horario_fim: e.target.value })}
              required
              testId="input-horario-fim"
            />
          </div>

          <div className="flex space-x-4">
            <Button type="submit" testId="submit-profissional" className="flex-1">
              {editingProf ? 'Atualizar' : 'Criar'} Profissional
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowModal(false);
                resetForm();
              }}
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

export default Profissionais;