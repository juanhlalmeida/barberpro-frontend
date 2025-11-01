import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Card from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import { UserCheck, Plus, Search, Phone, Edit, FileText } from 'lucide-react';
import api from '../api';

const Clientes = () => {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState([]);
  const [filteredClientes, setFilteredClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCliente, setEditingCliente] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    anotacoes: ''
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchClientes();
  }, []);

  useEffect(() => {
    const filtered = clientes.filter(cliente => 
      cliente.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cliente.telefone.includes(searchTerm)
    );
    setFilteredClientes(filtered);
  }, [searchTerm, clientes]);

  const fetchClientes = async () => {
    try {
      const response = await api.get(`/api/clientes?barbearia_id=${user.barbearia_id}`);
      setClientes(response.data);
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const clienteData = {
        ...formData,
        barbearia_id: user.barbearia_id
      };

      if (editingCliente) {
        await api.put(`/api/clientes/${editingCliente.id}`, clienteData);
      } else {
        await api.post('/api/clientes', clienteData);
      }

      setShowModal(false);
      resetForm();
      fetchClientes();
    } catch (error) {
      console.error('Erro ao salvar cliente:', error);
    }
  };

  const handleEdit = (cliente) => {
    setEditingCliente(cliente);
    setFormData({
      nome: cliente.nome,
      telefone: cliente.telefone,
      anotacoes: cliente.anotacoes || ''
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingCliente(null);
    setFormData({
      nome: '',
      telefone: '',
      anotacoes: ''
    });
  };

  if (loading) {
    return (
      <Layout activePage="/clientes">
        <div className="flex items-center justify-center h-64">
          <div className="text-primary text-xl">Carregando...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout activePage="/clientes">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Clientes</h1>
            <p className="text-gray-400">Gerencie sua base de clientes</p>
          </div>
          <Button
            testId="novo-cliente-button"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Novo Cliente</span>
          </Button>
        </div>

        {/* Search */}
        <Card>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              data-testid="search-cliente"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar cliente por nome ou telefone..."
              className="w-full pl-12 pr-4 py-3 bg-dark border border-dark-lighter rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-all"
            />
          </div>
        </Card>

        {/* Stats */}
        <Card testId="clientes-count">
          <div className="flex items-center space-x-3">
            <UserCheck className="text-primary" size={32} />
            <div>
              <h3 className="text-2xl font-bold text-white">{filteredClientes.length} Cliente(s)</h3>
              <p className="text-gray-400">Cadastrados na barbearia</p>
            </div>
          </div>
        </Card>

        {/* Clientes Grid */}
        {filteredClientes.length === 0 ? (
          <Card>
            <div className="text-center py-16" data-testid="empty-state">
              <UserCheck className="mx-auto text-gray-600 mb-4" size={64} />
              <p className="text-gray-400 text-lg">Nenhum cliente encontrado</p>
            </div>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClientes.map((cliente) => (
              <Card key={cliente.id} testId={`cliente-card-${cliente.id}`}>
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-dark font-bold text-xl">
                      {cliente.nome[0].toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white">{cliente.nome}</h3>
                      <div className="flex items-center space-x-1 text-gray-400 text-sm">
                        <Phone size={14} />
                        <span>{cliente.telefone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-dark rounded-lg p-3">
                      <p className="text-gray-400 text-xs mb-1">Total</p>
                      <p className="text-white font-bold text-lg">{cliente.total_agendamentos || 0}</p>
                    </div>
                    <div className="bg-dark rounded-lg p-3">
                      <p className="text-gray-400 text-xs mb-1">Concluídos</p>
                      <p className="text-green-400 font-bold text-lg">{cliente.agendamentos_concluidos || 0}</p>
                    </div>
                  </div>

                  {/* Anotações */}
                  {cliente.anotacoes && (
                    <div className="bg-dark rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-2">
                        <FileText className="text-primary" size={16} />
                        <p className="text-gray-400 text-xs font-semibold">Anotações:</p>
                      </div>
                      <p className="text-gray-300 text-sm italic">{cliente.anotacoes}</p>
                    </div>
                  )}

                  {/* Actions */}
                  <button
                    data-testid={`editar-cliente-${cliente.id}`}
                    onClick={() => handleEdit(cliente)}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-primary text-dark hover:bg-yellow-600 rounded-lg transition-all font-semibold"
                  >
                    <Edit size={16} />
                    <span>Editar Cliente</span>
                  </button>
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
        title={editingCliente ? 'Editar Cliente' : 'Novo Cliente'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Nome"
            value={formData.nome}
            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
            placeholder="Pedro Oliveira"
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

          <div className="flex flex-col space-y-2">
            <label className="text-sm font-semibold text-gray-300">Anotações (preferências, observações)</label>
            <textarea
              data-testid="input-anotacoes"
              value={formData.anotacoes}
              onChange={(e) => setFormData({ ...formData, anotacoes: e.target.value })}
              placeholder="Ex: Prefere corte degradado, sempre no sábado pela manhã"
              rows={4}
              className="px-4 py-3 bg-dark-card border border-dark-lighter rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-all resize-none"
            />
          </div>

          <div className="flex space-x-4">
            <Button type="submit" testId="submit-cliente" className="flex-1">
              {editingCliente ? 'Atualizar' : 'Criar'} Cliente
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

export default Clientes;