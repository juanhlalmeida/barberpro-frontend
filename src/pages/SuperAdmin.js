import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Card from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import { Shield, Plus, Edit, Trash2, Store } from 'lucide-react';
import api from '../api';

const SuperAdmin = () => {
  const navigate = useNavigate();
  const [barbearias, setBarbearias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBarbearia, setEditingBarbearia] = useState(null);
  
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    endereco: '',
    logo_url: ''
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }

    if (user.role !== 'superadmin') {
      navigate('/dashboard');
      return;
    }

    fetchBarbearias();
  }, []);

  const fetchBarbearias = async () => {
    try {
      const response = await api.get('/api/barbearias');
      setBarbearias(response.data);
    } catch (error) {
      console.error('Erro ao buscar barbearias:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBarbearia) {
        await api.put(`/api/barbearias/${editingBarbearia.id}`, formData);
      } else {
        const barbeariaData = {
          ...formData,
          status: 'ativo'
        };
        await api.post('/api/barbearias', barbeariaData);
      }

      setShowModal(false);
      resetForm();
      fetchBarbearias();
    } catch (error) {
      console.error('Erro ao salvar barbearia:', error);
    }
  };

  const handleEdit = (barbearia) => {
    setEditingBarbearia(barbearia);
    setFormData({
      nome: barbearia.nome,
      telefone: barbearia.telefone || '',
      endereco: barbearia.endereco || '',
      logo_url: barbearia.logo_url || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar esta barbearia? Todos os dados relacionados serão perdidos!')) {
      try {
        await api.delete(`/api/barbearias/${id}`);
        fetchBarbearias();
      } catch (error) {
        console.error('Erro ao deletar barbearia:', error);
      }
    }
  };

  const resetForm = () => {
    setEditingBarbearia(null);
    setFormData({
      nome: '',
      telefone: '',
      endereco: '',
      logo_url: ''
    });
  };

  if (loading) {
    return (
      <Layout activePage="/superadmin">
        <div className="flex items-center justify-center h-64">
          <div className="text-primary text-xl">Carregando...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout activePage="/superadmin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <Shield className="text-primary" size={32} />
              <h1 className="text-4xl font-bold text-white">Super Admin</h1>
            </div>
            <p className="text-gray-400">Gerencie todas as barbearias do sistema</p>
          </div>
          <Button
            testId="nova-barbearia-button"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Nova Barbearia</span>
          </Button>
        </div>

        {/* Stats */}
        <Card testId="barbearias-count">
          <div className="flex items-center space-x-3">
            <Store className="text-primary" size={32} />
            <div>
              <h3 className="text-2xl font-bold text-white">{barbearias.length} Barbearia(s)</h3>
              <p className="text-gray-400">Cadastradas no sistema</p>
            </div>
          </div>
        </Card>

        {/* Barbearias Grid */}
        {barbearias.length === 0 ? (
          <Card>
            <div className="text-center py-16" data-testid="empty-state">
              <Store className="mx-auto text-gray-600 mb-4" size={64} />
              <p className="text-gray-400 text-lg">Nenhuma barbearia cadastrada</p>
            </div>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {barbearias.map((barbearia) => (
              <Card key={barbearia.id} testId={`barbearia-card-${barbearia.id}`}>
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      {barbearia.logo_url ? (
                        <img
                          src={barbearia.logo_url}
                          alt={barbearia.nome}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center text-dark font-bold text-xl">
                          {barbearia.nome[0].toUpperCase()}
                        </div>
                      )}
                      <div>
                        <h3 className="text-xl font-bold text-white">{barbearia.nome}</h3>
                        <span className={`text-xs font-semibold ${
                          barbearia.status === 'ativo' ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {barbearia.status === 'ativo' ? 'Ativa' : 'Inativa'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="space-y-2 text-gray-300 text-sm">
                    {barbearia.telefone && <p>📞 {barbearia.telefone}</p>}
                    {barbearia.endereco && <p>📍 {barbearia.endereco}</p>}
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2 pt-2">
                    <button
                      data-testid={`editar-barbearia-${barbearia.id}`}
                      onClick={() => handleEdit(barbearia)}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-primary text-dark hover:bg-yellow-600 rounded-lg transition-all font-semibold"
                    >
                      <Edit size={16} />
                      <span>Editar</span>
                    </button>
                    <button
                      data-testid={`deletar-barbearia-${barbearia.id}`}
                      onClick={() => handleDelete(barbearia.id)}
                      className="flex items-center justify-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all font-semibold"
                    >
                      <Trash2 size={16} />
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
        title={editingBarbearia ? 'Editar Barbearia' : 'Nova Barbearia'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Nome da Barbearia"
            value={formData.nome}
            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
            placeholder="Barbearia Premium"
            required
            testId="input-nome"
          />

          <Input
            label="Telefone"
            value={formData.telefone}
            onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
            placeholder="(11) 99999-9999"
            testId="input-telefone"
          />

          <Input
            label="Endereço"
            value={formData.endereco}
            onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
            placeholder="Rua Exemplo, 123"
            testId="input-endereco"
          />

          <Input
            label="URL do Logo"
            value={formData.logo_url}
            onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
            placeholder="https://exemplo.com/logo.png"
            testId="input-logo-url"
          />

          <div className="flex space-x-4">
            <Button type="submit" testId="submit-barbearia" className="flex-1">
              {editingBarbearia ? 'Atualizar' : 'Criar'} Barbearia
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

export default SuperAdmin;
