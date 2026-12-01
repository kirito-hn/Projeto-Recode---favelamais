import { Link } from 'react-router-dom';

export default function Home() {
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

  const obterRotaPainel = () => {
    if (!usuario) return '/cadastro';
    if (usuario.perfil === 'ADMIN') return '/admin';
    if (usuario.perfil === 'EMPRESA') return '/minhas-vagas';
    return '/meu-curriculo';
  };

  return (
    <div style={styles.page}>
      {/* SEÇÃO 1: BANNER PRINCIPAL (HERO) */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <span style={styles.tag}>🚀 Economia Local & Oportunidades</span>
          <h1 style={styles.heroTitle}>
            Conectando talentos, serviços e comércios dentro da <span style={styles.highlight}>nossa comunidade</span>
          </h1>
          <p style={styles.heroSubtitle}>
            O <strong>Favela Mais+</strong> aproxima quem precisa trabalhar de quem precisa contratar. 
            Encontre vagas perto de casa, divulgue seus serviços autônomos e negocie direto pelo WhatsApp, sem burocracia.
          </p>

          <div style={styles.heroButtons}>
            <Link to="/vagas" style={styles.primaryBtn}>
              Explorar Vagas Abertas
            </Link>
            <Link to="/servicos" style={styles.secondaryBtn}>
              Contratar Serviços Locais
            </Link>
            <Link to={obterRotaPainel()} style={styles.outlineBtn}>
              {usuario ? 'Ir para Meu Painel' : 'Criar Conta Grátis'}
            </Link>
          </div>
        </div>
      </section>

      {/* SEÇÃO 2: COMO FUNCIONA (OS 3 PILARES) */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Feito para fortalecer quem faz a comunidade acontecer</h2>
        <p style={styles.sectionSubtitle}>
          Uma ponte simples e direta entre moradores, trabalhadores autônomos e empreendedores locais.
        </p>

        <div style={styles.cardsGrid}>
          {/* Card 1: Moradores */}
          <div style={styles.card}>
            <div style={styles.iconCircleBlue}>💼</div>
            <h3 style={styles.cardTitle}>Para Moradores</h3>
            <p style={styles.cardText}>
              Veja vagas de emprego na sua região com contato direto do empregador e cadastre seu currículo para ser encontrado pelos comércios locais.
            </p>
            <Link to="/vagas" style={styles.cardLink}>Ver vagas disponíveis →</Link>
          </div>

          {/* Card 2: Prestadores Autônomos */}
          <div style={styles.card}>
            <div style={styles.iconCircleGreen}>🛠️</div>
            <h3 style={styles.cardTitle}>Para Autônomos</h3>
            <p style={styles.cardText}>
              Trabalha com reformas, beleza, alimentação, entregas ou aulas? Crie sua vitrine gratuita e receba pedidos de orçamento direto no WhatsApp.
            </p>
            <Link to="/servicos" style={styles.cardLink}>Conhecer serviços locais →</Link>
          </div>

          {/* Card 3: Empresas e Comércios */}
          <div style={styles.card}>
            <div style={styles.iconCircleAmber}>🏪</div>
            <h3 style={styles.cardTitle}>Para Empresas Locais</h3>
            <p style={styles.cardText}>
              Anuncie suas vagas em poucos cliques e acesse nosso Banco de Currículos para contratar profissionais que já moram perto do seu negócio.
            </p>
            <Link to="/cadastro" style={styles.cardLink}>Cadastrar meu comércio →</Link>
          </div>
        </div>
      </section>

      {/* SEÇÃO 3: DIFERENCIAIS / CHAMADA FINAL */}
      <section style={styles.ctaBanner}>
        <div style={styles.ctaContent}>
          <h2 style={{ margin: '0 0 0.8rem 0', fontSize: '1.8rem' }}>
            Sem intermediários. Contato direto e rápido.
          </h2>
          <p style={{ margin: '0 0 1.5rem 0', color: '#cbd5e1', maxWidth: '650px', lineHeight: '1.6' }}>
            Aqui você não fica esperando respostas automáticas por semanas. Gostou de uma vaga ou precisa de um serviço? É só clicar e conversar direto com o responsável.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/cadastro" style={styles.ctaBtn}>
              Começar Agora
            </Link>
          </div>
        </div>
      </section>

      {/* RODAPÉ SIMPLES */}
      <footer style={styles.footer}>
        <p style={{ margin: 0 }}>
          <strong>Favela Mais+</strong> — Valorizando o trabalho e o empreendedorismo nas comunidades.
        </p>
      </footer>
    </div>
  );
}

const styles = {
  page: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: 'calc(100vh - 70px)',
    backgroundColor: '#f8fafc',
  },
  hero: {
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    color: '#fff',
    padding: '4.5rem 1.5rem',
    textAlign: 'center',
  },
  heroContent: {
    maxWidth: '850px',
    margin: '0 auto',
  },
  tag: {
    display: 'inline-block',
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    color: '#38bdf8',
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: 'bold',
    marginBottom: '1.2rem',
  },
  heroTitle: {
    fontSize: '2.5rem',
    lineHeight: '1.2',
    margin: '0 0 1.2rem 0',
    fontWeight: '800',
  },
  highlight: {
    color: '#38bdf8',
  },
  heroSubtitle: {
    fontSize: '1.1rem',
    lineHeight: '1.6',
    color: '#cbd5e1',
    margin: '0 auto 2rem auto',
    maxWidth: '700px',
  },
  heroButtons: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  primaryBtn: {
    backgroundColor: '#0284c7',
    color: '#fff',
    padding: '14px 24px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: '1rem',
  },
  secondaryBtn: {
    backgroundColor: '#16a34a',
    color: '#fff',
    padding: '14px 24px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: '1rem',
  },
  outlineBtn: {
    backgroundColor: 'transparent',
    color: '#fff',
    border: '2px solid #475569',
    padding: '12px 22px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: '1rem',
  },
  section: {
    padding: '4rem 1.5rem',
    maxWidth: '1100px',
    margin: '0 auto',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: '1.9rem',
    color: '#0f172a',
    margin: '0 0 0.6rem 0',
  },
  sectionSubtitle: {
    color: '#64748b',
    fontSize: '1.05rem',
    margin: '0 0 2.5rem 0',
  },
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
    gap: '1.5rem',
    textAlign: 'left',
  },
  card: {
    backgroundColor: '#fff',
    padding: '2rem',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.03)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  iconCircleBlue: {
    width: '48px',
    height: '48px',
    borderRadius: '10px',
    backgroundColor: '#e0f2fe',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
    marginBottom: '1rem',
  },
  iconCircleGreen: {
    width: '48px',
    height: '48px',
    borderRadius: '10px',
    backgroundColor: '#dcfce7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
    marginBottom: '1rem',
  },
  iconCircleAmber: {
    width: '48px',
    height: '48px',
    borderRadius: '10px',
    backgroundColor: '#fef3c7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
    marginBottom: '1rem',
  },
  cardTitle: {
    fontSize: '1.25rem',
    color: '#0f172a',
    margin: '0 0 0.6rem 0',
  },
  cardText: {
    color: '#475569',
    lineHeight: '1.6',
    fontSize: '0.95rem',
    margin: '0 0 1.2rem 0',
  },
  cardLink: {
    color: '#0284c7',
    fontWeight: 'bold',
    textDecoration: 'none',
    fontSize: '0.95rem',
  },
  ctaBanner: {
    backgroundColor: '#0f172a',
    color: '#fff',
    padding: '3.5rem 1.5rem',
    textAlign: 'center',
    marginTop: 'auto',
  },
  ctaContent: {
    maxWidth: '750px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  ctaBtn: {
    backgroundColor: '#38bdf8',
    color: '#0f172a',
    padding: '12px 28px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: '1rem',
  },
  footer: {
    backgroundColor: '#020617',
    color: '#94a3b8',
    textAlign: 'center',
    padding: '1.2rem',
    fontSize: '0.85rem',
  },
};