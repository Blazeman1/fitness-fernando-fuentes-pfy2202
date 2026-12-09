// Estructura de la página y panel del simulador de fallas.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { coreLunes, guardarPlan, hiitMiercoles, renderizarApp } from '../../../jest/utilidades';
import { estadoMock } from '../../config';
import { obtenerEscenario } from '../../mocks/simulador';
import { recargarPagina } from '../../utils/navegador';
import PanelSimulador from './PanelSimulador';

jest.mock('../../utils/navegador', () => ({ recargarPagina: jest.fn() }));

describe('Layout', () => {
  afterEach(() => {
    estadoMock.modo = 'service-worker';
  });

  it('tiene enlace para saltar al contenido, menú principal y pie', () => {
    renderizarApp('/no-existe');
    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveAttribute('href', '#contenido');
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Proyecto académico PFY2202');
  });

  it('sube al inicio de la página al cambiar de sección', async () => {
    const { user } = renderizarApp('/no-existe');
    window.scrollTo.mockClear();
    await user.click(screen.getByRole('link', { name: 'Mi plan' }));
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('el menú muestra cuántas sesiones del plan faltan por completar', () => {
    guardarPlan([coreLunes, { ...hiitMiercoles, completado: true }]);
    renderizarApp('/no-existe');
    expect(screen.getByRole('link', { name: 'Mi plan (1 por completar)' })).toHaveAttribute('href', '/mi-plan');
  });

  it('sin sesiones pendientes el menú no muestra contador', () => {
    guardarPlan([{ ...coreLunes, completado: true }]);
    renderizarApp('/no-existe');
    expect(screen.getByRole('link', { name: 'Mi plan' })).toBeInTheDocument();
  });

  it('avisa cuando la API simulada funciona en memoria', () => {
    estadoMock.modo = 'memoria';
    renderizarApp('/no-existe');
    expect(screen.getByText(/La app sigue funcionando con la API simulada en memoria/)).toBeInTheDocument();
  });
});

describe('PanelSimulador', () => {
  it('cambia el escenario del servidor y se cierra', async () => {
    const user = userEvent.setup();
    const { container } = render(<PanelSimulador />);
    const panel = container.querySelector('details');
    await user.click(screen.getByText(/Simulador de API · Normal/));
    expect(panel).toHaveAttribute('open');
    expect(screen.getByText('API simulada: Service Worker de MSW.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Error 500' }));
    expect(obtenerEscenario()).toBe('error500');
    expect(screen.getByText(/Simulador de API · Error 500/)).toBeInTheDocument();
    expect(panel).not.toHaveAttribute('open');
  });

  it('indica el modo en memoria', () => {
    estadoMock.modo = 'memoria';
    render(<PanelSimulador />);
    expect(screen.getByText('API simulada: en memoria (sin Service Worker).')).toBeInTheDocument();
    estadoMock.modo = 'service-worker';
  });

  it('"Recargar sin caché" recarga la página', async () => {
    render(<PanelSimulador />);
    await userEvent.click(screen.getByRole('button', { name: 'Recargar sin caché', hidden: true }));
    expect(recargarPagina).toHaveBeenCalled();
  });
});
