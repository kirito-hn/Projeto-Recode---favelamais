import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../services/api';

export default function MeuCurriculo() {
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
  const isMoradorOuPrestador =
    (usuario?.perfil === 'MORADOR' || usuario?.perfil === 'PRESTADOR') && usuario?.perfilId;

  const [carregando, setCarregando] = useState(true);
  const [form, setForm] = useState({
    nomeCompleto: '',
    dataNascimento: '',
    comunidade: '',
    telefone: '',
    emailContato: '',
    escolaridade: 'Ensino Médio Completo',
    experienciaProfissional: '',
    isAutonomo: false,
  });

  useEffect(() => {
    if (!isMoradorOuPrestador) return;

    const carregarDados = async () => {
      try {
        const response = await api.get(`/moradores/${usuario.perfilId}`);
        const dados = response.data;
        setForm({
          nomeCompleto: dados.nomeCompleto || '',
          dataNascimento: dados.dataNascimento || '',
          comunidade: dados.comunidade || '',
          telefone: dados.telefone || '',
          emailContato: dados.emailContato || '',
          escolaridade: dados.escolaridade || 'Ensino Médio Completo',
          experienciaProfissional: dados.experienciaProfissional || '',
          isAutonomo: Boolean(dados.isAutonomo),
        });
      } catch (error) {
        console.error('Erro ao carregar currículo:', error);
        alert('Não foi possível carregar os dados do seu currículo.');
      } finally {
        setCarregando(false);
      }
    };

    carregarDados();
  }, [isMoradorOuPrestador, usuario?.perfilId]);

  if (!isMoradorOuPrestador) {
    return <Navigate to="/login" />;
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/moradores/${usuario.perfilId}`, form);

      // Sincroniza o nome e o perfil no localStorage caso o usuário tenha ativado/desativado o modo autônomo
      const usuarioAtualizado = {
        ...usuario,
        nome: form.nomeCompleto,
        perfil: form.isAutonomo ? 'PRESTADOR' : 'MORADOR',
      };
      localStorage.setItem('usuario', JSON.stringify(usuarioAtualizado));

      alert('Currículo atualizado com sucesso!');
      window.location.reload();
    } catch (error) {
      alert('Erro ao atualizar currículo. Verifique os dados informados.');
    }
  };

  return (
    <div style={styles.container}>
      <h2>Meu Currículo e Dados Pessoais</h2>
      <p style={styles.subtitle}>
        Mantenha suas informações atualizadas para que as empresas da comunidade encontrem você.
      </p>

      {carregando ? (
        <p>Carregando seus dados...</p>
      ) : (
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Nome Completo</label>
            <input name="nomeCompleto" value={form.nomeCompleto} onChange={handleChange} required style={styles.input} />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Data de Nascimento</label>
            <input name="dataNascimento" type="date" value={form.dataNascimento} onChange={handleChange} required style={styles.input} />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Comunidade / Bairro</label>
            <input name="comunidade" value={form.comunidade} onChange={handleChange} required style={styles.input} />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Telefone / WhatsApp</label>
            <input name="telefone" value={form.telefone} onChange={handleChange} required style={styles.input} />
          </div>

          <div style={{ ...styles.fieldGroup, gridColumn: 'span 2' }}>
            <label style={styles.label}>E-mail para Contato</label>
            <input name="emailContato" type="email" value={form.emailContato} onChange={handleChange} required style={styles.input} />
          </div>

          <div style={{ ...styles.fieldGroup, gridColumn: 'span 2' }}>
            <label style={styles.label}>Escolaridade</label>
            <select name="escolaridade" value={form.escolaridade} onChange={handleChange} style={styles.input}>
              <option value="Ensino Fundamental Incompleto">Ensino Fundamental Incompleto</option>
              <option value="Ensino Fundamental Completo">Ensino Fundamental Completo</option>
              <option value="Ensino Médio Incompleto">Ensino Médio Incompleto</option>
              <option value="Ensino Médio Completo">Ensino Médio Completo</option>
              <option value="Ensino Técnico">Ensino Técnico</option>
              <option value="Ensino Superior Incompleto">Ensino Superior Incompleto</option>
              <option value="Ensino Superior Completo">Ensino Superior Completo</option>
            </select>
          </div>

          <div style={{ ...styles.fieldGroup, gridColumn: 'span 2' }}>
            <label style={styles.label}>Experiência Profissional e Habilidades</label>
            <textarea
              name="experienciaProfissional"
              value={form.experienciaProfissional}
              onChange={handleChange}
              rows="5"
              required
              style={{ ...styles.input, fontFamily: 'inherit' }}
            />
          </div>

          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              name="isAutonomo"
              checked={form.isAutonomo}
              onChange={handleChange}
            />
            <span>Atuo como prestador de serviço autônomo e quero divulgar meus serviços</span>
          </label>

          <button type="submit" style={styles.button}>Salvar Alterações</button>
        </form>
      )}
    </div>
  );
}

const styles = {
  container: { padding: '2rem', maxWidth: '800px', margin: '0 auto' },
  subtitle: { color: '#64748b', marginBottom: '1.5rem' },
  form: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: '4px' },
  label: { fontSize: '0.85rem', fontWeight: '600', color: '#334155' },
  input: { padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.95rem' },
  checkboxLabel: { gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '8px 0', color: '#1e293b' },
  button: { gridColumn: 'span 2', padding: '12px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' },
};