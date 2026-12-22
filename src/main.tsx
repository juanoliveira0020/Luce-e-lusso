import { Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/index.css';

/** Última barreira: se algo escapar, a pessoa vê uma mensagem em vez de uma tela em branco. */
class Root extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeContent: 'center', gap: 16, padding: 32, textAlign: 'center', fontFamily: 'Georgia, serif', color: '#242321' }}>
        <h1 style={{ fontWeight: 400, fontSize: 28 }}>LUCE E LUSSO</h1>
        <p style={{ fontFamily: 'sans-serif', fontSize: 15, color: '#77736D' }}>Algo não carregou como deveria. Atualize a página para tentar novamente.</p>
        <button type="button" onClick={() => window.location.reload()} style={{ justifySelf: 'center', padding: '14px 28px', background: '#242321', color: '#fff', border: 0, letterSpacing: '0.12em', fontSize: 12 }}>ATUALIZAR</button>
      </div>
    );
  }
}

createRoot(document.getElementById('root')!).render(
  <Root>
    <App />
  </Root>,
);

// cache de recursos pesados (imagens, modelos, fontes) entre visitas
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}
