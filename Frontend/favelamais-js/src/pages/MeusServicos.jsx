import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../services/api';

export default function MeusServicos() {
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
  const isMoradorOuPrestador =
    (usuario?.perfil === 'MORADOR' || usuario?.perfil === 'PRESTADOR') && usuario?.perfilId;

  const [servicos, setServicos] = useState([]);
  const [form, setForm] = useState({
    tituloServico: '',
    categoria: 'Reformas e Manutenção',
    descricaoServico: '',
    precoBase: '',
    disponibilidade: '',
  });

  const carregarMeusServicos = async () => {
    if (!isMoradorOuPrestador) return;
    try {
      const response = await api.get(`/servicos/morador/${usuario.perfilId}`);
      setServicos(response.data);
    } catch (error) {
      console.error('Erro ao carregar serviços:', error);
    }
  };

  useEffect(() => {
    if (isMoradorOuPrestador) {
      carregarMeusServicos();
    }
  }, [isMoradorOuPrestador]);

  if (!isMoradorOuPrestador) {
    return <Navigate to="/login" />;
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        precoBase: form.precoBase ? parseFloat(form.precoBase) : null,
        ativo: true,
      };

      await api.post(`/servicos/morador/${usuario.perfilId}`, payload);

      // Atualiza o perfil no navegador caso fosse MORADOR e virou PRESTADOR
      if (usuario.perfil === 'MORADOR') {
        const atualizado = { ...usuario, perfil: 'PRESTADOR' };
        localStorage.setItem('usuario', JSON.stringify(atualizado));
      }

      alert('Serviço divulgado com sucesso na vitrine!');

      setForm({
        tituloServico: '',
        categoria: 'Reformas e Manutenção',
        descricaoServico: '',
        precoBase: '',
        disponibilidade: '',
      });
      carregarMeusServicos();
    } catch (error) {
      alert('Erro ao cadastrar serviço. Verifique os dados.');
    }
  };

  const alternarAtivo = async (servico) => {
    try {
      await api.put(`/servicos/${servico.id}`, { ...servico, ativo: !servico.ativo });
      carregarMeusServicos();
    } catch (error) {
      alert('Erro ao alterar status do serviço.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Deseja realmente excluir este anúncio de serviço?')) {
      try {
        await api.delete(`/servicos/${id}`);
        carregarMeusServicos();
      } catch (error) {
        alert('Erro ao excluir serviço.');
      }
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <h2>Divulgar Meu Serviço</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        Anuncie suas habilidades para moradores e empresas da comunidade.
      </p>

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          name="tituloServico"
          placeholder="Título do Serviço (ex: Eletricista Residencial, Trancista, Bolos)"
          value={form.tituloServico}
          onChange={handleChange}
          required
          style={styles.input}
        />

        <select name="categoria" value={form.categoria} onChange={handleChange} style={styles.input}>
          <option value="Reformas e Manutenção">Reformas e Manutenção</option>
          <option value="Beleza e Estética">Beleza e Estética</option>
          <option value="Alimentação e Eventos">Alimentação e Eventos</option>
          <option value="Tecnologia e Informática">Tecnologia e Informática</option>
          <option value="Aulas e Reforço">Aulas e Reforço</option>
          <option value="Fretes e Entregas">Fretes e Entregas</option>
          <option value="Limpeza e Diarista">Limpeza e Diarista</option>
          <option value="Outros">Outros</option>
        </select>

        <input
          name="precoBase"
          type="number"
          step="0.01"
          placeholder="Valor inicial R$ (opcional - deixe vazio se for a combinar)"
          value={form.precoBase}
          onChange={handleChange}
          style={styles.input}
        />

        <input
          name="disponibilidade"
          placeholder="Disponibilidade (ex: Seg a Sáb, 8h às 18h)"
          value={form.disponibilidade}
          onChange={handleChange}
          style={styles.input}
        />

        <textarea
          name="descricaoServico"
          placeholder="Descreva o que você faz, diferenciais e região de atendimento..."
          value={form.descricaoServico}
          onChange={handleChange}
          rows="3"
          required
          style={{ ...styles.input, gridColumn: 'span 2', fontFamily: 'inherit' }}
        />

        <button type="submit" style={styles.button}>Publicar Serviço na Vitrine</button>
      </form>

      <h2 style={{ marginTop: '2.5rem' }}>Meus Serviços Anunciados</h2>
      {servicos.length === 0 ? (
        <p>Você ainda não anunciou nenhum serviço.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {servicos.map((servico) => (
            <li key={servico.id} style={styles.card}>
              <div>
                <strong>{servico.tituloServico}</strong> ({servico.categoria}) —{' '}
                <span style={{ color: servico.ativo ? '#16a34a' : '#dc2626', fontWeight: 'bold' }}>
                  {servico.ativo ? 'ATIVO' : 'PAUSADO'}
                </span>
                <br />
                <small style={{ color: '#64748b' }}>{servico.descricaoServico}</small>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => alternarAtivo(servico)} style={styles.statusBtn}>
                  {servico.ativo ? 'Pausar' : 'Ativar'}
                </button>
                <button onClick={() => handleDelete(servico.id)} style={styles.deleteBtn}>
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const styles = {
  form: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  input: { padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.95rem' },
  button: { gridColumn: 'span 2', padding: '12px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  card: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px', marginBottom: '10px', gap: '1rem' },
  statusBtn: { backgroundColor: '#f59e0b', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' },
  deleteBtn: { backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' },
};