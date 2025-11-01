import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Card from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import { Scissors, Plus, Edit, Power, Clock, DollarSign } from 'lucide-react';
import api from '../api';

const Servicos = () => {
  const navigate = useNavigate();
  const [servicos, setServicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingServico, setEditingServico] = useState(null);
  
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    duracao: '',
    valor: ''
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchServicos();
  }, []);

  const fetchServicos = async () => {
    try {
      const response = await api.get(`/api/servicos?barbearia_id=${user.barbearia_id}`);
      setServicos(response.data);
    } catch (error) {
      console.error('Erro ao buscar serviços:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const servicoData = {
        ...formData,
        barbearia_id: user.barbearia_id,
        duracao: parseInt(formData.duracao),
        valor: parseFloat(formData.valor),
        status: 'ativo'
      };

      if (editingServico) {
        await api.put(`/api/servicos/${editingServico.id}`, servicoData);
      } else {
        await api.post('/api/servicos', servicoData);
      }

      setShowModal(false);
      resetForm();
      fetchServicos();
    } catch (error) {
      console.error('Erro ao salvar serviço:', error);
    }
  };

  const handleEdit = (servico) => {
    setEditingServico(servico);
    setFormData({
      nome: servico.nome,
      descricao: servico.descricao || '',
      duracao: servico.duracao.toString(),
      valor: servico.valor.toString()
    });
    setShowModal(true);
  };

  const handleToggleStatus = async (id) => {
    try {
      await api.delete(`/api/servicos/${id}`);
      fetchServicos();
    } catch (error) {
      console.error('Erro ao desativar serviço:', error);
    }
  };

  const resetForm = () => {
    setEditingServico(null);
    setFormData({
      nome: '',
      descricao: '',
      duracao: '',
      valor: ''
    });
  };

  if (loading) {
    return (
      <Layout activePage="/servicos">
        <div className="flex items-center justify-center h-64">
          <div className="text-primary text-xl">Carregando...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout activePage="/servicos">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Serviços</h1>
            <p className="text-gray-400">Gerencie os serviços oferecidos</p>
          </div>
          <Button
            testId="novo-servico-button"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Novo Serviço</span>
          </Button>
        </div>

        {/* Stats */}
        <Card testId="servicos-count">
          <div className="flex items-center space-x-3">
            <Scissors className="text-primary" size={32} />
            <div>
              <h3 className="text-2xl font-bold text-white">{servicos.length} Serviço(s)</h3>
              <p className="text-gray-400">Disponíveis na barbearia</p>
            </div>
          </div>
        </Card>

        {/* Servicos List */}
        {servicos.length === 0 ? (
          <Card>
            <div className="text-center py-16" data-testid="empty-state">
              <Scissors className="mx-auto text-gray-600 mb-4" size={64} />
              <p className="text-gray-400 text-lg">Nenhum serviço cadastrado</p>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {servicos.map((servico) => (
              <Card key={servico.id} testId={`servico-card-${servico.id}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="w-16 h-16 bg-dark-lighter rounded-lg flex items-center justify-center flex-shrink-0">
                      <Scissors className="text-primary" size={32} />
                    </div>
                    
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-2xl font-bold text-white">{servico.nome}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          servico.status === 'ativo' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                        }`}>
                          {servico.status === 'ativo' ? 'Ativo' : 'Inativo'}
                        </span>
                      </div>
                      
                      {servico.descricao && (
                        <p className="text-gray-400">{servico.descricao}</p>
                      )}
                      
                      <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-2 text-gray-300">
                          <Clock className="text-primary" size={18} />
                          <span>{servico.duracao} minutos</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <DollarSign className="text-primary" size={18} />
                          <span className="text-primary font-bold text-xl">R$ {servico.valor.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <button
                      data-testid={`editar-servico-${servico.id}`}
                      onClick={() => handleEdit(servico)}
                      className="flex items-center space-x-2 px-4 py-2 bg-primary text-dark hover:bg-yellow-600 rounded-lg transition-all font-semibold"
                    >
                      <Edit size={16} />
                      <span>Editar</span>
                    </button>
                    <button
                      data-testid={`desativar-servico-${servico.id}`}
                      onClick={() => handleToggleStatus(servico.id)}
                      className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all font-semibold"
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
        title={editingServico ? 'Editar Serviço' : 'Novo Serviço'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Nome do Serviço"
            value={formData.nome}
            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
            placeholder="Corte + Barba"
            required
            testId="input-nome"
          />

          <div className="flex flex-col space-y-2">
            <label className="text-sm font-semibold text-gray-300">Descrição</label>
            <textarea
              data-testid="input-descricao"
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
              placeholder="Combo completo de corte de cabelo e barba"
              rows={3}
              className="px-4 py-3 bg-dark-card border border-dark-lighter rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Duração (minutos)"
              type="number"
              value={formData.duracao}
              onChange={(e) => setFormData({ ...formData, duracao: e.target.value })}
              placeholder="60"
              required
              testId="input-duracao"
            />

            <Input
              label="Valor (R$)"
              type="number"
              step="0.01"
              value={formData.valor}
              onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
              placeholder="60.00"
              required
              testId="input-valor"
            />
          </div>

          <div className="flex space-x-4">
            <Button type="submit" testId="submit-servico" className="flex-1">
              {editingServico ? 'Atualizar' : 'Criar'} Serviço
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

export default Servicos;
