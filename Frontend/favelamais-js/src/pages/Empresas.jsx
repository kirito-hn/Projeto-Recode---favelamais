import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Empresas() {
  // Recupera o usuário logado salvo no localStorage após o login
  const usuarioLogado = JSON.parse(localStorage.getItem('usuario') || 'null');
  const isAdmin = usuarioLogado?.perfil === 'ADMIN';

  const [empresas, setEmpresas] = useState([]);
  const [form, setForm] = useState({
    nomeFantasia: '',
    cnpj: '',
    comunidade: '',
    endereco: '',
    telefone: '',
    email: '',
    senha: '',
    emailContato: '',
    responsavelNome: '',
  });

  const carregarEmpresas = async () => {
    if (!isAdmin) return; // Bloqueia a chamada se não for ADMIN
    try {
      const response = await api.get('/admin/empresas');
      setEmpresas(response.data);
    } catch (error) {
      console.error('Erro ao buscar empresas:', error);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      carregarEmpresas();
    }
  }, [isAdmin]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        emailContato: form.emailContato.trim() || form.email,
      };

      await api.post('/auth/cadastro/empresa', payload);
      alert('Empresa cadastrada com sucesso! Agora você já pode fazer login.');

      setForm({
        nomeFantasia: '',
        cnpj: '',
        comunidade: '',
        endereco: '',
        telefone: '',
        email: '',
        senha: '',
        emailContato: '',
        responsavelNome: '',
      });

      if (isAdmin) {
        carregarEmpresas();
      }
    } catch (error) {
      const mensagemErro = error.response?.data || 'Erro ao cadastrar empresa. Verifique os dados.';
      alert(mensagemErro);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Deseja realmente excluir esta empresa e seu acesso?')) {
      try {
        await api.delete(`/admin/empresas/${id}`);
        carregarEmpresas();
      } catch (error) {
        alert('Erro ao excluir empresa.');
      }
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <h2>Cadastrar Nova Empresa</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <input name="nomeFantasia" placeholder="Nome Fantasia" value={form.nomeFantasia} onChange={handleChange} required style={styles.input} />
        <input name="cnpj" placeholder="CNPJ (opcional)" value={form.cnpj} onChange={handleChange} style={styles.input} />
        <input name="comunidade" placeholder="Comunidade" value={form.comunidade} onChange={handleChange} required style={styles.input} />
        <input name="endereco" placeholder="Endereço" value={form.endereco} onChange={handleChange} required style={styles.input} />
        <input name="telefone" placeholder="Telefone / WhatsApp" value={form.telefone} onChange={handleChange} required style={styles.input} />
        <input name="responsavelNome" placeholder="Nome do Responsável" value={form.responsavelNome} onChange={handleChange} required style={styles.input} />

        <input name="email" type="email" placeholder="E-mail de Login" value={form.email} onChange={handleChange} required style={styles.input} />
        <input name="senha" type="password" placeholder="Senha de Acesso" value={form.senha} onChange={handleChange} required style={styles.input} />

        <input name="emailContato" type="email" placeholder="E-mail Comercial para Contato (opcional)" value={form.emailContato} onChange={handleChange} style={{ ...styles.input, gridColumn: 'span 2' }} />

        <button type="submit" style={styles.button}>Cadastrar Empresa</button>
      </form>

      {/* Seção visível EXCLUSIVAMENTE para o Administrador */}
      {isAdmin && (
        <>
          <h2 style={{ marginTop: '2rem' }}>Empresas Cadastradas (Área Admin)</h2>
          {empresas.length === 0 ? (
            <p>Nenhuma empresa cadastrada ainda.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {empresas.map((emp) => (
                <li key={emp.id} style={styles.card}>
                  <div>
                    <strong>{emp.nomeFantasia}</strong> — {emp.comunidade}<br />
                    <small>Resp.: {emp.responsavelNome} | Tel: {emp.telefone} | Contato: {emp.emailContato}</small>
                  </div>
                  <button onClick={() => handleDelete(emp.id)} style={styles.deleteBtn}>Excluir</button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

const styles = {
  form: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  input: { padding: '10px', borderRadius: '5px', border: '1px solid #ccc' },
  button: { gridColumn: 'span 2', padding: '12px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' },
  card: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px', marginBottom: '10px' },
  deleteBtn: { backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer' },
};