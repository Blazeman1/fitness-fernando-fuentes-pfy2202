// La aplicación completa, con su BrowserRouter real.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('App', () => {
  beforeEach(() => window.history.pushState({}, '', '/'));

  it('navega por el menú entre Entrenamientos y Mi plan', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByRole('link', { name: 'Core en 15 minutos' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Mi plan' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Mi plan' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/mi-plan');
    await user.click(screen.getByRole('link', { name: 'Entrenamientos' }));
    expect(await screen.findByRole('heading', { name: '¿Qué entrenamos hoy?' })).toBeInTheDocument();
  });

  it('una ruta desconocida muestra la página 404', () => {
    window.history.pushState({}, '', '/no-existe');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Esta página se saltó el entrenamiento' })).toBeInTheDocument();
    expect(document.title).toBe('Página no encontrada · Pulso');
  });

  it('/entrenamientos redirige al inicio', async () => {
    window.history.pushState({}, '', '/entrenamientos');
    render(<App />);
    expect(await screen.findByRole('heading', { name: '¿Qué entrenamos hoy?' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });
});
