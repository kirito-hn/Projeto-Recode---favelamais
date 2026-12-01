import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function RecuperarSenha() {
  const navigate = useNavigate();
  const [etapa, setEtapa] = useState(1); // 1 = pedir código | 2 = redefinir senha
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  const handleSolicitarCodigo = async (e) => {
    e.preventDefault();
    setCarregando(true);
    try {
      const response = await api.post('/auth/esqueci-senha', { email });
      alert(response.data);

      // Limpa os campos da etapa 2 antes de trocar de tela
      setCodigo('');
      setNovaSenha('');
      setEtapa(2);
    } catch (error) {
      const msg = error.response?.data || 'Erro ao enviar código. Verifique o e-mail digitado.';
      alert(typeof msg === 'string' ? msg : 'Erro ao solicitar código.');
    } finally {
      setCarregando(false);
    }
  };

  const handleRedefinirSenha = async (e) => {
    e.preventDefault();
    setCarregando(true);
    try {
      const response = await api.post('/auth/redefinir-senha', {
        email,
        codigo: codigo.trim(),
        novaSenha,
      });

      alert(response.data || 'Senha alterada com sucesso!');

      // Limpa tudo e redireciona para a tela de Entrar
      setEmail('');
      setCodigo('');
      setNovaSenha('');
      navigate('/login');
    } catch (error) {
      const msg = error.response?.data || 'Código inválido. Tente novamente.';
      alert(typeof msg === 'string' ? msg : 'Erro ao redefinir senha.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Recuperar Senha</h2>

        {etapa === 1 ? (
          <>
            <p style={styles.subtitle}>
              Digite o e-mail cadastrado na sua conta para receber um código de verificação.
            </p>
            <form onSubmit={handleSolicitarCodigo} style={styles.form}>
              <input
                key="input-email"
                type="email"
                placeholder="Seu e-mail de login"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={styles.input}
              />
              <button type="submit" disabled={carregando} style={styles.button}>
                {carregando ? 'Enviando código...' : 'Enviar Código por E-mail'}
              </button>
            </form>
          </>
        ) : (
          <>
            <p style={styles.subtitle}>
              Enviamos um código de 6 dígitos para <strong>{email}</strong>. Digite-o abaixo junto com sua nova senha.
            </p>
            <form onSubmit={handleRedefinirSenha} style={styles.form} autoComplete="off">
              <input
                key="input-codigo"
                type="text"
                name="codigo-verificacao"
                autoComplete="one-time-code"
                placeholder="Código de 6 dígitos"
                maxLength="6"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                required
                style={styles.input}
              />
              <input
                key="input-nova-senha"
                type="password"
                name="nova-senha"
                autoComplete="new-password"
                placeholder="Digite a Nova Senha"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                required
                style={styles.input}
              />
              <button type="submit" disabled={carregando} style={styles.buttonGreen}>
                {carregando ? 'Salvando...' : 'Confirmar Nova Senha'}
              </button>
            </form>
          </>
        )}

        <p style={styles.footer}>
          <Link to="/login" style={{ color: '#0284c7', fontWeight: 'bold' }}>
            ← Voltar para o Login
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '75vh', padding: '1rem' },
  card: { width: '100%', maxWidth: '420px', padding: '2rem', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#fff', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' },
  title: { margin: '0 0 0.5rem 0', textAlign: 'center', color: '#0f172a' },
  subtitle: { margin: '0 0 1.5rem 0', textAlign: 'center', fontSize: '0.9rem', color: '#64748b', lineHeight: '1.5' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  input: { padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '1rem' },
  button: { padding: '12px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' },
  buttonGreen: { padding: '12px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' },
  footer: { textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem' },
};