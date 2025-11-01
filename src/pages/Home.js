import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, User, Award, Clock, Users } from 'lucide-react';
import Button from '../components/Button';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-dark flex flex-col">
      {/* Header */}
      <div className="p-6 flex items-center justify-center border-b border-dark-lighter">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
            <svg className="w-8 h-8 text-dark" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
            </svg>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-primary">BarberPro</h1>
            <p className="text-sm text-gray-400">Sua barbearia de confiança</p>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-6xl w-full">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-bold text-white mb-4">Bem-vindo ao BarberPro</h2>
            <p className="text-xl text-gray-400">Escolha como você quer acessar o sistema</p>
          </div>

          {/* Main Cards */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {/* Cliente Card */}
            <div
              data-testid="cliente-card"
              className="bg-dark-card rounded-2xl p-8 border-2 border-dark-lighter hover:border-primary transition-all cursor-pointer transform hover:scale-105"
            >
              <div className="flex flex-col items-center text-center space-y-6">
                <div className="w-24 h-24 bg-dark-lighter rounded-full flex items-center justify-center">
                  <Calendar className="text-primary" size={48} />
                </div>
                <div>
                  <h3 className="text-3xl font-bold text-white mb-2">Sou Cliente</h3>
                  <p className="text-gray-400">Agende seu horário de forma rápida e prática, sem precisar fazer login</p>
                </div>
                <Button
                  testId="agendar-horario-button"
                  onClick={() => navigate('/agendar')}
                  className="w-full text-lg py-4"
                >
                  Agendar Horário →
                </Button>
              </div>
            </div>

            {/* Barbeiro/Admin Card */}
            <div
              data-testid="admin-card"
              className="bg-dark-card rounded-2xl p-8 border-2 border-primary hover:border-yellow-500 transition-all cursor-pointer transform hover:scale-105"
            >
              <div className="flex flex-col items-center text-center space-y-6">
                <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center">
                  <User className="text-dark" size={48} />
                </div>
                <div>
                  <h3 className="text-3xl font-bold text-white mb-2">Sou Barbeiro/Admin</h3>
                  <p className="text-gray-400">Acesse o painel administrativo para gerenciar agendamentos e clientes</p>
                </div>
                <Button
                  testId="fazer-login-button"
                  onClick={() => navigate('/login')}
                  variant="outline"
                  className="w-full text-lg py-4"
                >
                  Fazer Login →
                </Button>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6">
            <div
              data-testid="feature-profissionais"
              className="bg-dark-card rounded-xl p-6 text-center border border-dark-lighter"
            >
              <div className="w-16 h-16 bg-dark-lighter rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="text-primary" size={32} />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Profissionais Qualificados</h4>
              <p className="text-gray-400">Equipe treinada e experiente para o melhor atendimento</p>
            </div>

            <div
              data-testid="feature-agendamento"
              className="bg-dark-card rounded-xl p-6 text-center border border-dark-lighter"
            >
              <div className="w-16 h-16 bg-dark-lighter rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="text-primary" size={32} />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Agendamento Fácil</h4>
              <p className="text-gray-400">Marque seu horário online de forma rápida e prática</p>
            </div>

            <div
              data-testid="feature-atendimento"
              className="bg-dark-card rounded-xl p-6 text-center border border-dark-lighter"
            >
              <div className="w-16 h-16 bg-dark-lighter rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="text-primary" size={32} />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Atendimento de Qualidade</h4>
              <p className="text-gray-400">Horários flexíveis e serviços personalizados</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;