import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const INIT_MORADOR = {
  nomeCompleto: '', dataNascimento: '', comunidade: '', telefone: '',
  email: '', senha: '', emailContato: '', escolaridade: 'Ensino Médio Completo',
  experienciaProfissional: '', isAutonomo: false,
};

const INIT_EMPRESA = {
  nomeFantasia: '', cnpj: '', comunidade: '', endereco: '',
  telefone: '', email: '', senha: '', emailContato: '', responsavelNome: '',
};

export default function Cadastro() {
  const navigate = useNavigate();
  const [aba, setAba] = useState('morador');
  const [morador, setMorador] = useState(INIT_MORADOR);
  const [empresa, setEmpresa] = useState(INIT_EMPRESA);
  const [verSenha, setVerSenha] = useState(false);

  useEffect(() => {
    setMorador(INIT_MORADOR);
    setEmpresa(INIT_EMPRESA);
    setVerSenha(false);
  }, []);

  const trocarAba = (novaAba) => {
    setMorador(INIT_MORADOR);
    setEmpresa(INIT_EMPRESA);
    setVerSenha(false);
    setAba(novaAba);
  };

  const onMorador = (e) => {
    const { name, value, type, checked } = e.target;
    setMorador((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const onEmpresa = (e) => {
    const { name, value } = e.target;
    setEmpresa((p) => ({ ...p, [name]: value }));
  };

  const enviarMorador = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/cadastro/morador', { ...morador, emailContato: morador.emailContato.trim() || morador.email });
      alert('Conta cadastrada com sucesso! Faça login.');
      navigate('/login');
    } catch (err) {
      alert(err.response?.data || 'Erro ao cadastrar morador.');
    }
  };

  const enviarEmpresa = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/cadastro/empresa', { ...empresa, emailContato: empresa.emailContato.trim() || empresa.email });
      alert('Empresa cadastrada com sucesso! Faça login.');
      navigate('/login');
    } catch (err) {
      alert(err.response?.data || 'Erro ao cadastrar empresa.');
    }
  };

  return (
    <div style={s.box}>
      <div style={s.card}>
        <h2 style={s.h2}>Criar Conta no Favela Mais+</h2>
        <p style={s.sub}>Escolha como você deseja participar da comunidade</p>

        <div style={s.tabs}>
          <button type="button" onClick={() => trocarAba('morador')} style={aba === 'morador' ? s.on : s.off}>Sou Morador / Autônomo</button>
          <button type="button" onClick={() => trocarAba('empresa')} style={aba === 'empresa' ? s.on : s.off}>Sou Empresa / Comércio</button>
        </div>

        {aba === 'morador' ? (
          <form onSubmit={enviarMorador} style={s.form} autoComplete="off">
            <input name="nomeCompleto" placeholder="Nome Completo" value={morador.nomeCompleto} onChange={onMorador} required style={s.inp} />
            <div style={s.col}>
              <label style={s.lbl}>Data de nascimento</label>
              <input name="dataNascimento" type="date" value={morador.dataNascimento} onChange={onMorador} required style={s.inp} />
            </div>
            <input name="comunidade" placeholder="Comunidade / Bairro" value={morador.comunidade} onChange={onMorador} required style={s.inp} />
            <input name="telefone" placeholder="Telefone / WhatsApp" value={morador.telefone} onChange={onMorador} required style={s.inp} />
            <input name="email" type="email" autoComplete="off" placeholder="E-mail de Login" value={morador.email} onChange={onMorador} required style={s.inp} />
            <div style={s.col}>
              <input name="senha" type={verSenha ? 'text' : 'password'} autoComplete="new-password" placeholder="Crie uma Senha" value={morador.senha} onChange={onMorador} required style={s.inp} />
              <label style={s.eye}><input type="checkbox" checked={verSenha} onChange={(e) => setVerSenha(e.target.checked)} /> Mostrar senha</label>
            </div>
            <select name="escolaridade" value={morador.escolaridade} onChange={onMorador} style={{ ...s.inp, gridColumn: 'span 2' }}>
              <option value="Ensino Fundamental Incompleto">Ensino Fundamental Incompleto</option>
              <option value="Ensino Fundamental Completo">Ensino Fundamental Completo</option>
              <option value="Ensino Médio Incompleto">Ensino Médio Incompleto</option>
              <option value="Ensino Médio Completo">Ensino Médio Completo</option>
              <option value="Ensino Técnico">Ensino Técnico</option>
              <option value="Ensino Superior Incompleto">Ensino Superior Incompleto</option>
              <option value="Ensino Superior Completo">Ensino Superior Completo</option>
            </select>
            <textarea name="experienciaProfissional" placeholder="Experiências, cursos ou habilidades..." value={morador.experienciaProfissional} onChange={onMorador} rows="3" required style={{ ...s.inp, gridColumn: 'span 2', fontFamily: 'inherit' }} />
            <label style={s.chk}><input type="checkbox" name="isAutonomo" checked={morador.isAutonomo} onChange={onMorador} /> <span><strong>Sou prestador de serviço autônomo</strong> e quero divulgar meus serviços</span></label>
            <button type="submit" style={s.btnG}>Criar Conta de Morador / Autônomo</button>
          </form>
        ) : (
          <form onSubmit={enviarEmpresa} style={s.form} autoComplete="off">
            <input name="nomeFantasia" placeholder="Nome Fantasia da Empresa" value={empresa.nomeFantasia} onChange={onEmpresa} required style={s.inp} />
            <input name="cnpj" placeholder="CNPJ (opcional)" value={empresa.cnpj} onChange={onEmpresa} style={s.inp} />
            <input name="comunidade" placeholder="Comunidade / Bairro" value={empresa.comunidade} onChange={onEmpresa} required style={s.inp} />
            <input name="endereco" placeholder="Endereço Completo" value={empresa.endereco} onChange={onEmpresa} required style={s.inp} />
            <input name="telefone" placeholder="Telefone / WhatsApp" value={empresa.telefone} onChange={onEmpresa} required style={s.inp} />
            <input name="responsavelNome" placeholder="Nome do Responsável" value={empresa.responsavelNome} onChange={onEmpresa} required style={s.inp} />
            <input name="email" type="email" autoComplete="off" placeholder="E-mail de Login" value={empresa.email} onChange={onEmpresa} required style={s.inp} />
            <div style={s.col}>
              <input name="senha" type={verSenha ? 'text' : 'password'} autoComplete="new-password" placeholder="Crie uma Senha" value={empresa.senha} onChange={onEmpresa} required style={s.inp} />
              <label style={s.eye}><input type="checkbox" checked={verSenha} onChange={(e) => setVerSenha(e.target.checked)} /> Mostrar senha</label>
            </div>
            <input name="emailContato" type="email" placeholder="E-mail para Contato (opcional)" value={empresa.emailContato} onChange={onEmpresa} style={{ ...s.inp, gridColumn: 'span 2' }} />
            <button type="submit" style={s.btnB}>Criar Conta de Empresa</button>
          </form>
        )}

        <p style={s.foot}>Já possui cadastro? <Link to="/login" style={{ color: '#0284c7', fontWeight: 'bold' }}>Entrar agora</Link></p>
      </div>
    </div>
  );
}

const s = {
  box: { padding: '2rem 1rem', maxWidth: '760px', margin: '0 auto' },
  card: { backgroundColor: '#fff', padding: '2rem', borderRadius: '10px', border: '1px solid #e2e8f0' },
  h2: { margin: '0 0 0.4rem', textAlign: 'center', color: '#0f172a' },
  sub: { margin: '0 0 1.5rem', textAlign: 'center', color: '#64748b', fontSize: '0.95rem' },
  tabs: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '1.5rem', backgroundColor: '#f1f5f9', padding: '6px', borderRadius: '8px' },
  off: { padding: '10px', border: 'none', backgroundColor: 'transparent', color: '#475569', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  on: { padding: '10px', border: 'none', backgroundColor: '#fff', color: '#0284c7', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  form: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', alignItems: 'start' },
  col: { display: 'flex', flexDirection: 'column', gap: '4px' },
  lbl: { fontSize: '0.8rem', color: '#475569', fontWeight: '600' },
  inp: { padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.95rem' },
  eye: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#475569', cursor: 'pointer', marginTop: '2px' },
  chk: { gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '8px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.9rem' },
  btnG: { gridColumn: 'span 2', padding: '12px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  btnB: { gridColumn: 'span 2', padding: '12px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  foot: { textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: '#475569' },
};