import { useEffect, useState } from 'react';
import api from '../services/api';

export default function MuralVagas() {
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

  // Apenas ADMIN e MORADOR (incluindo PRESTADOR, que é um morador com currículo) podem enviar
  const podeEnviarCurriculo =
    usuario?.perfil === 'ADMIN' ||
    usuario?.perfil === 'MORADOR' ||
    usuario?.perfil === 'PRESTADOR';

  const [vagas, setVagas] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [enviandoId, setEnviandoId] = useState(null);

  useEffect(() => {
    const carregarVagas = async () => {
      try {
        const response = await api.get('/vagas');
        const abertas = response.data.filter((v) => v.statusVaga === 'ABERTA');
        setVagas(abertas);
      } catch (error) {
        console.error('Erro ao carregar vagas:', error);
      } finally {
        setCarregando(false);
      }
    };

    carregarVagas();
  }, []);

  const vagasFiltradas = vagas.filter((v) => {
    const termo = filtro.toLowerCase();
    return (
      v.titulo?.toLowerCase().includes(termo) ||
      v.descricao?.toLowerCase().includes(termo) ||
      v.empresa?.nomeFantasia?.toLowerCase().includes(termo) ||
      v.empresa?.comunidade?.toLowerCase().includes(termo)
    );
  });

  const formatarSalario = (valor) => {
    if (!valor) return 'A combinar';
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const handleEnviarCurriculo = async (vaga) => {
    const confirmar = window.confirm(
      `Deseja enviar seu currículo automaticamente por e-mail para ${vaga.empresa?.nomeFantasia}?`
    );
    if (!confirmar) return;

    setEnviandoId(vaga.id);
    try {
      const payload = {
        moradorId: usuario.perfil === 'ADMIN' ? null : usuario.perfilId,
      };

      const response = await api.post(`/vagas/${vaga.id}/enviar-curriculo`, payload);
      alert(response.data || 'Currículo enviado com sucesso!');
    } catch (error) {
      const msg = error.response?.data || 'Não foi possível enviar o currículo por e-mail.';
      alert(typeof msg === 'string' ? msg : 'Erro ao enviar e-mail.');
    } finally {
      setEnviandoId(null);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h2>Mural de Vagas na Comunidade</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        Encontre oportunidades perto de você e envie seu currículo cadastrado diretamente para a empresa.
      </p>

      <input
        type="text"
        placeholder="Buscar por cargo, empresa ou comunidade..."
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        style={styles.searchInput}
      />

      {carregando ? (
        <p>Carregando vagas...</p>
      ) : vagasFiltradas.length === 0 ? (
        <p>Nenhuma vaga aberta encontrada no momento.</p>
      ) : (
        <div style={styles.grid}>
          {vagasFiltradas.map((vaga) => (
            <div key={vaga.id} style={styles.card}>
              <div>
                <div style={styles.cardHeader}>
                  <h3 style={{ margin: 0, color: '#0f172a' }}>{vaga.titulo}</h3>
                  <span style={styles.badgeContrato}>{vaga.tipoContrato || 'CLT'}</span>
                </div>

                <p style={styles.empresaInfo}>
                  <strong>{vaga.empresa?.nomeFantasia}</strong> • {vaga.empresa?.comunidade}
                </p>

                <p style={styles.salario}>
                  <strong>Salário:</strong> {formatarSalario(vaga.salario)}
                </p>

                <p style={styles.descricao}>{vaga.descricao}</p>

                {vaga.requisitos && (
                  <p style={styles.requisitos}>
                    <strong>Requisitos:</strong> {vaga.requisitos}
                  </p>
                )}
              </div>

              <div style={styles.footer}>
                <small style={{ color: '#64748b' }}>
                  E-mail da empresa: {vaga.empresa?.emailContato}
                </small>

                {podeEnviarCurriculo && (
                  <button
                    onClick={() => handleEnviarCurriculo(vaga)}
                    disabled={enviandoId === vaga.id}
                    style={styles.emailBtn}
                  >
                    {enviandoId === vaga.id
                      ? 'Enviando currículo...'
                      : '✉️ Enviar Currículo por E-mail'}
                  </button>
                )}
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
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1.2rem' },
  card: { border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1.2rem', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 2px 4px rgba(0,0,0,0.03)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '0.4rem' },
  badgeContrato: { backgroundColor: '#f1f5f9', color: '#334155', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 'bold' },
  empresaInfo: { fontSize: '0.9rem', color: '#0284c7', margin: '0 0 0.6rem 0' },
  salario: { fontSize: '0.9rem', color: '#16a34a', margin: '0 0 0.6rem 0' },
  descricao: { fontSize: '0.9rem', color: '#334155', margin: '0 0 0.6rem 0' },
  requisitos: { fontSize: '0.85rem', color: '#475569', backgroundColor: '#f8fafc', padding: '8px', borderRadius: '6px', margin: '0 0 1rem 0' },
  footer: { display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid #f1f5f9', paddingTop: '0.8rem' },
  emailBtn: { width: '100%', backgroundColor: '#0284c7', color: '#fff', padding: '10px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '0.9rem', cursor: 'pointer' },
};