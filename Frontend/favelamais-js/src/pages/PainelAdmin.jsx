import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../services/api';

export default function PainelAdmin() {
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
  const isAdmin = usuario?.perfil === 'ADMIN';

  const [aba, setAba] = useState('usuarios');
  const [resumo, setResumo] = useState({ totalUsuarios: 0, totalEmpresas: 0, totalMoradores: 0, totalVagas: 0, totalServicos: 0 });
  const [usuarios, setUsuarios] = useState([]);
  const [vagas, setVagas] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const carregarDados = async () => {
    if (!isAdmin) return;
    setCarregando(true);
    try {
      const [r1, r2, r3, r4] = await Promise.all([
        api.get('/admin/resumo'),
        api.get('/admin/usuarios'),
        api.get('/vagas'),
        api.get('/servicos'),
      ]);
      setResumo(r1.data);
      setUsuarios(r2.data);
      setVagas(r3.data);
      setServicos(r4.data);
    } catch (err) {
      console.error('Erro ao carregar admin:', err);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    if (isAdmin) carregarDados();
  }, [isAdmin]);

  if (!isAdmin) return <Navigate to="/login" />;

  const alternarUsuario = async (id) => {
    try {
      await api.patch(`/admin/usuarios/${id}/status`);
      carregarDados();
    } catch { alert('Erro ao alterar status.'); }
  };

  const deletarUsuario = async (id, email) => {
    if (!window.confirm(`Tem certeza que deseja EXCLUIR permanentemente o usuário ${email} e todos os seus anúncios?`)) return;
    try {
      await api.delete(`/admin/usuarios/${id}`);
      carregarDados();
    } catch { alert('Erro ao excluir usuário.'); }
  };

  const encerrarVaga = async (id) => {
    try {
      await api.patch(`/admin/vagas/${id}/encerrar`);
      carregarDados();
    } catch { alert('Erro ao encerrar vaga.'); }
  };

  const deletarVaga = async (id) => {
    if (!window.confirm('Excluir esta vaga definitivamente?')) return;
    try {
      await api.delete(`/admin/vagas/${id}`);
      carregarDados();
    } catch { alert('Erro ao excluir vaga.'); }
  };

  const alternarServico = async (id) => {
    try {
      await api.patch(`/admin/servicos/${id}/status`);
      carregarDados();
    } catch { alert('Erro ao alterar serviço.'); }
  };

  const deletarServico = async (id) => {
    if (!window.confirm('Excluir este serviço definitivamente?')) return;
    try {
      await api.delete(`/admin/servicos/${id}`);
      carregarDados();
    } catch { alert('Erro ao excluir serviço.'); }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1100px', margin: '0 auto' }}>
      <h2>Painel Administrativo — Favela Mais+</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Acompanhe os indicadores e modere contas, vagas e serviços.</p>

      <div style={s.grid}>
        <div style={s.card}><span style={s.val}>{resumo.totalUsuarios}</span><span style={s.lbl}>Usuários Totais</span></div>
        <div style={s.card}><span style={s.val}>{resumo.totalEmpresas}</span><span style={s.lbl}>Empresas</span></div>
        <div style={s.card}><span style={s.val}>{resumo.totalMoradores}</span><span style={s.lbl}>Moradores / Currículos</span></div>
        <div style={s.card}><span style={s.val}>{resumo.totalVagas}</span><span style={s.lbl}>Vagas</span></div>
        <div style={s.card}><span style={s.val}>{resumo.totalServicos}</span><span style={s.lbl}>Serviços</span></div>
      </div>

      <div style={s.tabs}>
        <button onClick={() => setAba('usuarios')} style={aba === 'usuarios' ? s.tabOn : s.tabOff}>Usuários ({usuarios.length})</button>
        <button onClick={() => setAba('vagas')} style={aba === 'vagas' ? s.tabOn : s.tabOff}>Vagas ({vagas.length})</button>
        <button onClick={() => setAba('servicos')} style={aba === 'servicos' ? s.tabOn : s.tabOff}>Serviços ({servicos.length})</button>
      </div>

      {carregando ? <p>Carregando dados...</p> : (
        <>
          {aba === 'usuarios' && (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {usuarios.map((u) => (
                <li key={u.id} style={s.item}>
                  <div>
                    <strong>{u.email}</strong> — <span style={s.badge}>{u.perfil}</span><br />
                    <small style={{ color: u.ativo ? '#16a34a' : '#dc2626', fontWeight: 'bold' }}>
                      Status: {u.ativo ? 'ATIVO' : 'BLOQUEADO'}
                    </small>
                  </div>
                  {u.perfil !== 'ADMIN' && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => alternarUsuario(u.id)} style={u.ativo ? s.btnWarn : s.btnOk}>
                        {u.ativo ? 'Bloquear' : 'Reativar'}
                      </button>
                      <button onClick={() => deletarUsuario(u.id, u.email)} style={s.btnDel}>
                        Excluir
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          {aba === 'vagas' && (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {vagas.map((v) => (
                <li key={v.id} style={s.item}>
                  <div>
                    <strong>{v.titulo}</strong> ({v.empresa?.nomeFantasia || 'Empresa'})<br />
                    <small style={{ color: v.statusVaga === 'ABERTA' ? '#16a34a' : '#dc2626', fontWeight: 'bold' }}>Status: {v.statusVaga}</small>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {v.statusVaga === 'ABERTA' && <button onClick={() => encerrarVaga(v.id)} style={s.btnWarn}>Encerrar</button>}
                    <button onClick={() => deletarVaga(v.id)} style={s.btnDel}>Excluir</button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {aba === 'servicos' && (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {servicos.map((sv) => (
                <li key={sv.id} style={s.item}>
                  <div>
                    <strong>{sv.tituloServico}</strong> — {sv.categoria} ({sv.morador?.nomeCompleto || 'Prestador'})<br />
                    <small style={{ color: sv.ativo ? '#16a34a' : '#dc2626', fontWeight: 'bold' }}>Status: {sv.ativo ? 'ATIVO' : 'PAUSADO'}</small>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => alternarServico(sv.id)} style={s.btnWarn}>{sv.ativo ? 'Pausar' : 'Ativar'}</button>
                    <button onClick={() => deletarServico(sv.id)} style={s.btnDel}>Excluir</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

const s = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', marginBottom: '2rem' },
  card: { backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1.2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  val: { fontSize: '1.8rem', fontWeight: 'bold', color: '#0284c7' },
  lbl: { fontSize: '0.85rem', color: '#475569', marginTop: '4px' },
  tabs: { display: 'flex', gap: '10px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px', marginBottom: '1.5rem' },
  tabOff: { padding: '8px 16px', border: 'none', backgroundColor: '#f1f5f9', color: '#475569', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  tabOn: { padding: '8px 16px', border: 'none', backgroundColor: '#0284c7', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  item: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px', marginBottom: '10px', backgroundColor: '#fff', gap: '1rem' },
  badge: { backgroundColor: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' },
  btnWarn: { backgroundColor: '#f59e0b', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' },
  btnOk: { backgroundColor: '#16a34a', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' },
  btnDel: { backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' },
};