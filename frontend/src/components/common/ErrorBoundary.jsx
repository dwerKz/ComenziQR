import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { areEroare: false };
  }

  static getDerivedStateFromError() {
    return { areEroare: true };
  }

  componentDidCatch(eroare, info) {
    console.error(eroare, info);
  }

  render() {
    if (this.state.areEroare) {
      return (
        <div className="ecran-eroare-critica">
          <h1>Ceva nu a mers bine</h1>
          <p className="nota-info">
            A apărut o eroare neașteptată. Reîncarcă pagina și încearcă din nou.
          </p>
          <button className="buton-principal" onClick={() => window.location.reload()}>
            Reîncarcă pagina
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
