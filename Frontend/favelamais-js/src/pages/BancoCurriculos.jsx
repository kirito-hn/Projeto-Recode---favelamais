import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../services/api';

export default function BancoCurriculos() {
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
  const temPermissao = usuario?.perfil === 'EMPRESA' || usuario?.perfil === 'ADMIN';

  const [moradores, setMoradores] = useState([]);
  const [filtro, setFiltro] = useState('');

  useEffect(() => {
    if (!temPermissao) return;

    const carregarCurriculos = async () => {
      try {
        const response = await api.get('/moradores');
        setMoradores(response.data);
      } catch (error) {
        console.error('Erro ao carregar currículos:', error);
      }
    };

    carregarCurriculos();
  }, [temPermissao]);

  if (!temPermissao) {
    return <Navigate to="/login" />;
  }

  const curriculosFiltrados = moradores.filter((m) => {
    const termo = filtro.toLowerCase();
    return (
      m.nomeCompleto?.toLowerCase().includes(termo) ||
      m.comunidade?.toLowerCase().includes(termo) ||
      m.experienciaProfissional?.toLowerCase().includes(termo) ||
      m.escolaridade?.toLowerCase().includes(termo)
    );
  });

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h2>Banco de Currículos da Comunidade</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        Encontre talentos locais e visualize as informações de contato para entrevista.
      </p>

      <input
        type="text"
        placeholder="Filtrar por comunidade, habilidade, cargo ou escolaridade..."
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        style={styles.searchInput}
      />

      {curriculosFiltrados.length === 0 ? (
        <p>Nenhum currículo encontrado.</p>
      ) : (
        <div style={styles.grid}>
          {curriculosFiltrados.map((m) => (
            <div key={m.id} style={styles.card}>
              <div>
                <div style={styles.cardHeader}>
                  <h3 style={{ margin: 0, color: '#0f172a' }}>{m.nomeCompleto}</h3>
                  <span style={styles.badge}>{m.comunidade}</span>
                </div>

                <p style={styles.info}>
                  <strong>Escolaridade:</strong> {m.escolaridade || 'Não informada'}
                </p>

                <p style={styles.exp}>
                  <strong>Experiência / Habilidades:</strong><br />
                  {m.experienciaProfissional || 'Sem descrição cadastrada.'}
                </p>
              </div>

              <div style={styles.footer}>
                <small style={{ color: '#475569' }}>
                  <strong>Tel:</strong> {m.telefone || 'Não informado'}
                </small>
                <small style={{ color: '#475569' }}>
                  <strong>E-mail:</strong> {m.emailContato}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  searchInput: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '1.5rem', fontSize: '1rem', boxSizing: 'border-box' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' },
  card: { border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1.2rem', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 2px 4px rgba(0,0,0,0.03)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '0.8rem' },
  badge: { backgroundColor: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 'bold' },
  info: { fontSize: '0.9rem', color: '#334155', margin: '0 0 0.5rem 0' },
  exp: { fontSize: '0.9rem', color: '#475569', backgroundColor: '#f8fafc', padding: '8px', borderRadius: '6px', margin: '0 0 1rem 0' },
  footer: { display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px solid #f1f5f9', paddingTop: '0.8rem' },
};