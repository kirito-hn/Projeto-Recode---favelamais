import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('usuario');
    navigate('/login');
    window.location.reload();
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>
        <Link to="/" style={styles.logo}>Favela Mais+</Link>
      </div>

      <div style={styles.links}>
        {/* Links públicos (todos veem) */}
        <Link to="/vagas" style={styles.link}>Mural de Vagas</Link>
        <Link to="/servicos" style={styles.link}>Serviços Locais</Link>

        {/* Links exclusivos por perfil */}
        {(usuario?.perfil === 'EMPRESA' || usuario?.perfil === 'ADMIN') && (
          <Link to="/curriculos" style={styles.link}>Banco de Currículos</Link>
        )}

        {usuario?.perfil === 'ADMIN' && (
          <>
            <Link to="/empresas" style={styles.link}>Empresas</Link>
            <Link to="/admin" style={styles.link}>Painel Admin</Link>
          </>
        )}

        {usuario?.perfil === 'EMPRESA' && (
          <Link to="/minhas-vagas" style={styles.link}>Minhas Vagas</Link>
        )}

        {(usuario?.perfil === 'MORADOR' || usuario?.perfil === 'PRESTADOR') && (
          <>
            <Link to="/meu-curriculo" style={styles.link}>Meu Currículo</Link>
            <Link to="/meus-servicos" style={styles.link}>Anunciar Serviço</Link>
          </>
        )}
      </div>

      <div style={styles.userArea}>
        {usuario ? (
          <>
            <span style={styles.userName}>
              Olá, <strong>{usuario.nome}</strong> ({usuario.perfil})
            </span>
            <button onClick={handleLogout} style={styles.logoutBtn}>
              Sair
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Entrar</Link>
            <Link to="/cadastro" style={styles.registerBtn}>Criar Conta</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    backgroundColor: '#0f172a',
    color: '#fff',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  logo: {
    color: '#38bdf8',
    fontSize: '1.3rem',
    fontWeight: 'bold',
    textDecoration: 'none',
  },
  links: {
    display: 'flex',
    gap: '1.2rem',
    alignItems: 'center',
  },
  link: {
    color: '#e2e8f0',
    textDecoration: 'none',
    fontSize: '0.95rem',
  },
  userArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  userName: {
    fontSize: '0.9rem',
    color: '#cbd5e1',
  },
  logoutBtn: {
    backgroundColor: '#ef4444',
    color: '#fff',
    border: 'none',
    padding: '6px 14px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  registerBtn: {
    backgroundColor: '#0284c7',
    color: '#fff',
    padding: '6px 12px',
    borderRadius: '5px',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: 'bold',
  },
};