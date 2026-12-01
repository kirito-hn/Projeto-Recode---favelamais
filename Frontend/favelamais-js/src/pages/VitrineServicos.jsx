import { useEffect, useState } from 'react';
import api from '../services/api';

export default function VitrineServicos() {
  const [servicos, setServicos] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('');
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const carregarServicos = async () => {
      try {
        const response = await api.get('/servicos');
        // Exibe apenas serviços ativos na vitrine pública
        const ativos = response.data.filter((s) => s.ativo !== false);
        setServicos(ativos);
      } catch (error) {
        console.error('Erro ao carregar serviços:', error);
      } finally {
        setCarregando(false);
      }
    };

    carregarServicos();
  }, []);

  const servicosFiltrados = servicos.filter((s) => {
    const termo = filtro.toLowerCase();
    const bateTexto =
      s.tituloServico?.toLowerCase().includes(termo) ||
      s.descricaoServico?.toLowerCase().includes(termo) ||
      s.morador?.nomeCompleto?.toLowerCase().includes(termo) ||
      s.morador?.comunidade?.toLowerCase().includes(termo);

    const bateCategoria = categoriaSelecionada === '' || s.categoria === categoriaSelecionada;

    return bateTexto && bateCategoria;
  });

  const formatarPreco = (valor) => {
    if (!valor) return 'Orçamento a combinar';
    return `A partir de ${Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`;
  };

  const formatarLinkWhatsApp = (telefone, tituloServico, nomePrestador) => {
    if (!telefone) return '#';
    const numeros = telefone.replace(/\D/g, '');
    const ddi = numeros.startsWith('55') ? numeros : `55${numeros}`;
    const texto = encodeURIComponent(
      `Olá ${nomePrestador}! Vi seu anúncio de *${tituloServico}* no Favela Mais+ e gostaria de pedir um orçamento.`
    );
    return `https://wa.me{ddi}?text=${texto}`;
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h2>Serviços Autônomos na Comunidade</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        Valorize o trabalho local! Encontre profissionais perto de você e negocie direto pelo WhatsApp.
      </p>

      <div style={styles.filterBar}>
        <input
          type="text"
          placeholder="Buscar por serviço, profissional ou comunidade..."
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          style={styles.searchInput}
        />

        <select
          value={categoriaSelecionada}
          onChange={(e) => setCategoriaSelecionada(e.target.value)}
          style={styles.selectInput}
        >
          <option value="">Todas as Categorias</option>
          <option value="Reformas e Manutenção">Reformas e Manutenção</option>
          <option value="Beleza e Estética">Beleza e Estética</option>
          <option value="Alimentação e Eventos">Alimentação e Eventos</option>
          <option value="Tecnologia e Informática">Tecnologia e Informática</option>
          <option value="Aulas e Reforço">Aulas e Reforço</option>
          <option value="Fretes e Entregas">Fretes e Entregas</option>
          <option value="Limpeza e Diarista">Limpeza e Diarista</option>
          <option value="Outros">Outros</option>
        </select>
      </div>

      {carregando ? (
        <p>Carregando serviços...</p>
      ) : servicosFiltrados.length === 0 ? (
        <p>Nenhum serviço encontrado com esses filtros.</p>
      ) : (
        <div style={styles.grid}>
          {servicosFiltrados.map((servico) => (
            <div key={servico.id} style={styles.card}>
              <div>
                <div style={styles.cardHeader}>
                  <h3 style={{ margin: 0, color: '#0f172a' }}>{servico.tituloServico}</h3>
                  <span style={styles.badgeCategoria}>{servico.categoria}</span>
                </div>

                <p style={styles.prestadorInfo}>
                  <strong>{servico.morador?.nomeCompleto}</strong> • {servico.morador?.comunidade}
                </p>

                <p style={styles.preco}>{formatarPreco(servico.precoBase)}</p>

                <p style={styles.descricao}>{servico.descricaoServico}</p>

                {servico.disponibilidade && (
                  <p style={styles.disponibilidade}>
                    <strong>Disponibilidade:</strong> {servico.disponibilidade}
                  </p>
                )}
              </div>

              <div style={styles.footer}>
                {servico.morador?.telefone && (
                  <a
                    href={formatarLinkWhatsApp(
                      servico.morador.telefone,
                      servico.tituloServico,
                      servico.morador.nomeCompleto
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.whatsBtn}
                  >
                    Solicitar Orçamento (WhatsApp)
                  </a>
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
  filterBar: { display: 'flex', gap: '10px', marginBottom: '1.5rem', flexWrap: 'wrap' },
  searchInput: { flex: 2, minWidth: '240px', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem' },
  selectInput: { flex: 1, minWidth: '200px', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', backgroundColor: '#fff' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1.2rem' },
  card: { border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1.2rem', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 2px 4px rgba(0,0,0,0.03)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '0.4rem' },
  badgeCategoria: { backgroundColor: '#fef3c7', color: '#92400e', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 'bold' },
  prestadorInfo: { fontSize: '0.9rem', color: '#0284c7', margin: '0 0 0.6rem 0' },
  preco: { fontSize: '0.95rem', color: '#16a34a', fontWeight: 'bold', margin: '0 0 0.6rem 0' },
  descricao: { fontSize: '0.9rem', color: '#334155', margin: '0 0 0.6rem 0' },
  disponibilidade: { fontSize: '0.85rem', color: '#475569', backgroundColor: '#f8fafc', padding: '8px', borderRadius: '6px', margin: '0 0 1rem 0' },
  footer: { borderTop: '1px solid #f1f5f9', paddingTop: '0.8rem' },
  whatsBtn: { display: 'block', textAlign: 'center', backgroundColor: '#22c55e', color: '#fff', padding: '9px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold', fontSize: '0.9rem' },
};