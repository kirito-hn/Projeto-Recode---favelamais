import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../services/api';

export default function MinhasVagas() {
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
  const isEmpresa = usuario?.perfil === 'EMPRESA' && usuario?.perfilId;

  const [vagas, setVagas] = useState([]);
  const [form, setForm] = useState({
    titulo: '',
    descricao: '',
    requisitos: '',
    salario: '',
    tipoContrato: 'CLT',
  });

  const carregarMinhasVagas = async () => {
    if (!isEmpresa) return;
    try {
      const response = await api.get(`/vagas/empresa/${usuario.perfilId}`);
      setVagas(response.data);
    } catch (error) {
      console.error('Erro ao carregar vagas da empresa:', error);
    }
  };

  useEffect(() => {
    if (isEmpresa) {
      carregarMinhasVagas();
    }
  }, [isEmpresa]);

  if (!isEmpresa) {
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
        salario: form.salario ? parseFloat(form.salario) : null,
        statusVaga: 'ABERTA',
      };

      await api.post(`/vagas/empresa/${usuario.perfilId}`, payload);
      alert('Vaga publicada com sucesso!');

      setForm({
        titulo: '',
        descricao: '',
        requisitos: '',
        salario: '',
        tipoContrato: 'CLT',
      });
      carregarMinhasVagas();
    } catch (error) {
      alert('Erro ao publicar vaga. Verifique os dados.');
    }
  };

  const alternarStatus = async (vaga) => {
    const novoStatus = vaga.statusVaga === 'ABERTA' ? 'FECHADA' : 'ABERTA';
    try {
      await api.put(`/vagas/${vaga.id}`, { ...vaga, statusVaga: novoStatus });
      carregarMinhasVagas();
    } catch (error) {
      alert('Erro ao atualizar status da vaga.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Deseja realmente excluir esta vaga?')) {
      try {
        await api.delete(`/vagas/${id}`);
        carregarMinhasVagas();
      } catch (error) {
        alert('Erro ao excluir vaga.');
      }
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <h2>Publicar Nova Vaga ({usuario.nome})</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <input name="titulo" placeholder="Título da Vaga (ex: Atendente de Loja)" value={form.titulo} onChange={handleChange} required style={styles.input} />
        
        <select name="tipoContrato" value={form.tipoContrato} onChange={handleChange} style={styles.input}>
          <option value="CLT">CLT</option>
          <option value="PJ / MEI">PJ / MEI</option>
          <option value="Temporário / Diária">Temporário / Diária</option>
          <option value="Estágio / Jovem Aprendiz">Estágio / Jovem Aprendiz</option>
        </select>

        <input
          name="salario"
          type="number"
          step="0.01"
          placeholder="Salário R$ (deixe vazio se for A combinar)"
          value={form.salario}
          onChange={handleChange}
          style={{ ...styles.input, gridColumn: 'span 2' }}
        />

        <textarea
          name="descricao"
          placeholder="Descrição das atividades e horário de trabalho..."
          value={form.descricao}
          onChange={handleChange}
          rows="3"
          required
          style={{ ...styles.input, gridColumn: 'span 2', fontFamily: 'inherit' }}
        />

        <textarea
          name="requisitos"
          placeholder="Requisitos desejados (opcional)..."
          value={form.requisitos}
          onChange={handleChange}
          rows="2"
          style={{ ...styles.input, gridColumn: 'span 2', fontFamily: 'inherit' }}
        />

        <button type="submit" style={styles.button}>Publicar Vaga no Mural</button>
      </form>

      <h2 style={{ marginTop: '2.5rem' }}>Minhas Vagas Publicadas</h2>
      {vagas.length === 0 ? (
        <p>Você ainda não publicou nenhuma vaga.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {vagas.map((vaga) => (
            <li key={vaga.id} style={styles.card}>
              <div>
                <strong>{vaga.titulo}</strong> ({vaga.tipoContrato}) —{' '}
                <span style={{ color: vaga.statusVaga === 'ABERTA' ? '#16a34a' : '#dc2626', fontWeight: 'bold' }}>
                  {vaga.statusVaga}
                </span>
                <br />
                <small style={{ color: '#64748b' }}>{vaga.descricao}</small>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => alternarStatus(vaga)} style={styles.statusBtn}>
                  {vaga.statusVaga === 'ABERTA' ? 'Encerrar' : 'Reabrir'}
                </button>
                <button onClick={() => handleDelete(vaga.id)} style={styles.deleteBtn}>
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
  button: { gridColumn: 'span 2', padding: '12px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  card: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px', marginBottom: '10px', gap: '1rem' },
  statusBtn: { backgroundColor: '#f59e0b', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' },
  deleteBtn: { backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' },
};