import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    setEmail('');
    setSenha('');
    setErro('');
    setMostrarSenha(false);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      const response = await api.post('/auth/login', { email, senha });
      const dadosUsuario = response.data;

      localStorage.setItem('usuario', JSON.stringify(dadosUsuario));
      setEmail('');
      setSenha('');

      if (dadosUsuario.perfil === 'ADMIN') {
        navigate('/admin');
      } else if (dadosUsuario.perfil === 'EMPRESA') {
        navigate('/minhas-vagas');
      } else {
        navigate('/vagas');
      }

      window.location.reload();
    } catch (error) {
      const mensagem = error.response?.data || 'E-mail ou senha inválidos.';
      setErro(typeof mensagem === 'string' ? mensagem : 'Erro ao conectar com o servidor.');
      setSenha('');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Entrar no Favela Mais+</h2>
        <p style={styles.subtitle}>Acesse sua conta para gerenciar vagas, serviços ou oportunidades</p>

        {erro && <div style={styles.errorBox}>{erro}</div>}

        <form onSubmit={handleSubmit} style={styles.form} autoComplete="off">
          <div style={styles.fieldGroup}>
            <label style={styles.label}>E-mail</label>
            <input
              type="email"
              name="login-email"
              autoComplete="off"
              placeholder="seuemail@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Senha</label>
            <input
              type={mostrarSenha ? 'text' : 'password'}
              name="login-senha"
              autoComplete="new-password"
              placeholder="••••••••"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              style={styles.input}
            />

            <label style={styles.showPassLabel}>
              <input
                type="checkbox"
                checked={mostrarSenha}
                onChange={(e) => setMostrarSenha(e.target.checked)}
              />
              <span>Mostrar senha</span>
            </label>
          </div>

          <button type="submit" disabled={carregando} style={styles.button}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' }}>
          <Link to="/recuperar-senha" style={{ color: '#0284c7', textDecoration: 'none', fontWeight: 'bold' }}>
            Esqueci minha senha
          </Link>
        </p>

        <p style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.9rem', color: '#64748b' }}>
          Ainda não tem conta?{' '}
          <Link to="/cadastro" style={{ color: '#0284c7', textDecoration: 'none', fontWeight: 'bold' }}>
            Criar conta
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '75vh', padding: '1rem' },
  card: { width: '100%', maxWidth: '400px', padding: '2rem', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)', backgroundColor: '#fff' },
  title: { margin: '0 0 0.5rem 0', textAlign: 'center', color: '#0f172a' },
  subtitle: { margin: '0 0 1.5rem 0', textAlign: 'center', fontSize: '0.9rem', color: '#64748b' },
  errorBox: { backgroundColor: '#fee2e2', color: '#b91c1c', padding: '10px', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.9rem', textAlign: 'center' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: '4px' },
  label: { fontSize: '0.9rem', fontWeight: '600', color: '#334155' },
  input: { padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '1rem' },
  showPassLabel: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#475569', cursor: 'pointer', marginTop: '4px' },
  button: { marginTop: '0.5rem', padding: '12px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' },
};