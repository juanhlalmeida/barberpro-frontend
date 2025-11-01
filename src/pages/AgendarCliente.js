import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import { Calendar, Scissors, User, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../api';

const AgendarCliente = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [barbearias, setBarbearias] = useState([]);
  const [selectedBarbearia, setSelectedBarbearia] = useState(null);
  const [servicos, setServicos] = useState([]);
  const [profissionais, setProfissionais] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    servico_id: '',
    profissional_id: '',
    data: '',
    hora: ''
  });

  useEffect(() => {
    fetchBarbearias();
  }, []);

  const fetchBarbearias = async () => {
    try {
      // Por enquanto, vamos buscar todas as barbearias ativas
      // Em produção, você pode ter uma rota pública para listar barbearias
      const response = await api.get('/api/barbearias');
      setBarbearias(response.data.filter(b => b.status === 'ativo'));
    } catch (error) {
      console.error('Erro ao buscar barbearias:', error);
    }
  };

  const selectBarbearia = async (barbearia) => {
    setSelectedBarbearia(barbearia);
    setLoading(true);
    try {
      const [servicosRes, profsRes] = await Promise.all([
        api.get(`/api/servicos?barbearia_id=${barbearia.id}`),
        api.get(`/api/profissionais?barbearia_id=${barbearia.id}`)
      ]);
      setServicos(servicosRes.data);
      setProfissionais(profsRes.data.filter(p => p.status === 'ativo'));
      setStep(2);
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
      setError('Erro ao carregar dados da barbearia');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const servico = servicos.find(s => s.id === formData.servico_id);
      const profissional = profissionais.find(p => p.id === formData.profissional_id);

      const dataHora = new Date(`${formData.data}T${formData.hora}:00`);

      const agendamentoData = {
        barbearia_id: selectedBarbearia.id,
        cliente_nome: formData.nome,
        cliente_telefone: formData.telefone,
        profissional_id: formData.profissional_id,
        profissional_nome: profissional.nome,
        servico_id: formData.servico_id,
        servico_nome: servico.nome,
        data_hora: dataHora.toISOString(),
        status: 'agendado'
      };

      await api.post('/api/agendamentos', agendamentoData);
      setSuccess(true);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao criar agendamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark">
      {/* Header */}
      <div className="bg-dark-card border-b border-dark-lighter p-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Scissors className="text-dark" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-primary">BarberPro</h1>
              <p className="text-sm text-gray-400">Agendamento Online</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="text-gray-400 hover:text-primary transition-all"
            data-testid="voltar-inicio"
          >
            ← Voltar
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-8">
        {/* Step Indicator */}
        <div className="flex items-center justify-center mb-8 space-x-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= s ? 'bg-primary text-dark' : 'bg-dark-card text-gray-500'
              }`}>
                {s}
              </div>
              {s < 3 && <div className={`w-16 h-1 mx-2 ${
                step > s ? 'bg-primary' : 'bg-dark-card'
              }`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Selecionar Barbearia */}
        {step === 1 && (
          <Card>
            <h2 className="text-3xl font-bold text-white mb-2">Selecione a Barbearia</h2>
            <p className="text-gray-400 mb-6">Escolha a barbearia onde deseja agendar</p>

            {barbearias.length === 0 ? (
              <p className="text-gray-400 text-center py-8">Nenhuma barbearia disponível no momento</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {barbearias.map((barbearia) => (
                  <button
                    key={barbearia.id}
                    data-testid={`select-barbearia-${barbearia.id}`}
                    onClick={() => selectBarbearia(barbearia)}
                    className="bg-dark p-6 rounded-lg border-2 border-dark-lighter hover:border-primary transition-all text-left"
                  >
                    <h3 className="text-xl font-bold text-white mb-2">{barbearia.nome}</h3>
                    {barbearia.endereco && <p className="text-gray-400 text-sm">{barbearia.endereco}</p>}
                    {barbearia.telefone && <p className="text-gray-400 text-sm">{barbearia.telefone}</p>}
                  </button>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* Step 2: Formulário de Agendamento */}
        {step === 2 && (
          <Card>
            <h2 className="text-3xl font-bold text-white mb-2">Agende seu Horário</h2>
            <p className="text-gray-400 mb-6">Preencha os dados abaixo para confirmar</p>

            {error && (
              <div data-testid="error-message" className="bg-red-600 bg-opacity-20 border border-red-600 text-red-400 px-4 py-3 rounded-lg mb-6 flex items-start space-x-3">
                <AlertCircle className="flex-shrink-0 mt-0.5" size={20} />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Seu Nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="João Silva"
                  required
                  testId="input-nome"
                />
                <Input
                  label="Seu Telefone"
                  value={formData.telefone}
                  onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                  placeholder="(11) 99999-9999"
                  required
                  testId="input-telefone"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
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
                    {servicos.map((serv) => (
                      <option key={serv.id} value={serv.id}>
                        {serv.nome} - R$ {serv.valor.toFixed(2)} ({serv.duracao} min)
                      </option>
                    ))}
                  </select>
                </div>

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
                    {profissionais.map((prof) => (
                      <option key={prof.id} value={prof.id}>{prof.nome}</option>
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
                  label="Horário"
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
                  Seu agendamento será verificado em nosso sistema. Se o horário estiver disponível, você receberá uma confirmação.
                </p>
              </div>

              <div className="flex space-x-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setStep(1)}
                  className="flex-1"
                >
                  Voltar
                </Button>
                <Button
                  type="submit"
                  testId="submit-agendamento"
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? 'Verificando...' : 'Confirmar Agendamento'}
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Step 3: Sucesso */}
        {step === 3 && success && (
          <Card>
            <div className="text-center py-8" data-testid="success-state">
              <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="text-white" size={48} />
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">Agendamento Confirmado!</h2>
              <p className="text-gray-400 mb-8">
                Seu horário foi confirmado com sucesso. Você receberá mais detalhes em breve.
              </p>

              <div className="bg-dark rounded-lg p-6 mb-8 text-left">
                <h3 className="text-xl font-bold text-primary mb-4">Detalhes do Agendamento</h3>
                <div className="space-y-3 text-gray-300">
                  <p><span className="font-semibold">Cliente:</span> {formData.nome}</p>
                  <p><span className="font-semibold">Telefone:</span> {formData.telefone}</p>
                  <p><span className="font-semibold">Serviço:</span> {servicos.find(s => s.id === formData.servico_id)?.nome}</p>
                  <p><span className="font-semibold">Profissional:</span> {profissionais.find(p => p.id === formData.profissional_id)?.nome}</p>
                  <p><span className="font-semibold">Data/Hora:</span> {formData.data} às {formData.hora}</p>
                </div>
              </div>

              <Button
                testId="voltar-inicio-button"
                onClick={() => navigate('/')}
                className="w-full"
              >
                Voltar para Início
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AgendarCliente;