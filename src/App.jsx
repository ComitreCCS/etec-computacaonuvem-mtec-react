import { useEffect, useState } from 'react';

const rawUrl = (import.meta.env.VITE_API_URL || '').trim();
const BASE_URL = (
  rawUrl.startsWith('http://') || rawUrl.startsWith('https://')
    ? rawUrl
    : 'https://pokeapi.co/api/v2'
).replace(/\/$/, '');

export default function App() {
  const [pokemons, setPokemons] = useState([]);
  const [busca, setBusca] = useState('');
  const [selecionado, setSelecionado] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function carregarLista() {
      setCarregando(true);
      setErro('');

      try {
        const resposta = await fetch(`${BASE_URL}/pokemon?limit=12`);
        if (!resposta.ok) {
          throw new Error('Não foi possível carregar a lista de Pokémon.');
        }

        const dados = await resposta.json();
        const detalhesBasicos = await Promise.all(
          dados.results.map(async (item) => {
            const res = await fetch(item.url);
            return res.json();
          })
        );

        setPokemons(detalhesBasicos);
      } catch (err) {
        setErro(err.message);
      } finally {
        setCarregando(false);
      }
    }

    carregarLista();
  }, []);

  async function abrirDetalhes(nomeOuId) {
    const termo = String(nomeOuId || '').trim().toLowerCase();
    if (!termo) return;

    setCarregando(true);
    setErro('');

    try {
      const resposta = await fetch(`${BASE_URL}/pokemon/${termo}`);
      if (!resposta.ok) {
        throw new Error(`Pokémon "${termo}" não encontrado.`);
      }

      const dados = await resposta.json();
      setSelecionado(dados);
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }

  function aoBuscar(e) {
    e.preventDefault();
    abrirDetalhes(busca);
  }

  return (
    <main style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Pokédex React — PokeAPI</h1>

      <form onSubmit={aoBuscar} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome ou número (ex.: pikachu, 25)"
          style={{ flex: 1, padding: '0.6rem' }}
        />
        <button type="submit" style={{ padding: '0.6rem 1rem' }}>
          Buscar
        </button>
      </form>

      {carregando && <p>Carregando...</p>}
      {erro && <p style={{ color: 'crimson' }}>{erro}</p>}

      {selecionado && (
        <section style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '1.25rem', marginBottom: '2rem' }}>
          <button type="button" onClick={() => setSelecionado(null)} style={{ marginBottom: '1rem' }}>
            ← Voltar para a lista
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
            <img
              src={selecionado.sprites?.other?.['official-artwork']?.front_default || selecionado.sprites?.front_default}
              alt={selecionado.name}
              width={140}
              height={140}
            />
            <div>
              <h2 style={{ textTransform: 'capitalize', marginTop: 0 }}>
                #{selecionado.id} {selecionado.name}
              </h2>
              <p>
                <strong>Tipos:</strong>{' '}
                {selecionado.types.map((t) => t.type.name).join(', ')}
              </p>
              <p>
                <strong>Altura:</strong> {selecionado.height / 10} m | <strong>Peso:</strong> {selecionado.weight / 10} kg
              </p>
              <p>
                <strong>Habilidades:</strong>{' '}
                {selecionado.abilities.map((a) => a.ability.name).join(', ')}
              </p>
            </div>
          </div>
        </section>
      )}

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
        {pokemons.map((pokemon) => (
          <article
            key={pokemon.id}
            style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1rem', textAlign: 'center' }}
          >
            <img
              src={pokemon.sprites?.front_default}
              alt={pokemon.name}
              width={96}
              height={96}
            />
            <h3 style={{ textTransform: 'capitalize', margin: '0.5rem 0' }}>
              #{pokemon.id} {pokemon.name}
            </h3>
            <button type="button" onClick={() => abrirDetalhes(pokemon.name)}>
              Ver detalhes
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}