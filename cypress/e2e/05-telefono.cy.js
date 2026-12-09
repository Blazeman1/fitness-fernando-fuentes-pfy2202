// FLUJO 5: el recorrido completo en la pantalla de un teléfono.
describe('En un teléfono', () => {
  beforeEach(() => cy.viewport('iphone-x'));

  it('se usa sin desplazarse hacia el lado: explorar, ver detalle y seguir el plan', () => {
    cy.visit('/');
    cy.get('main article').should('have.length', 12);
    cy.sinDesbordeHorizontal();

    cy.findByRole('button', { name: 'Flexibilidad' }).click();
    cy.findByRole('link', { name: 'Movilidad para la espalda' }).click();
    cy.findAllByTestId('ejercicio').should('have.length.at.least', 1);
    cy.sinDesbordeHorizontal();
    cy.agregarAlPlan('Domingo');

    cy.findByRole('link', { name: /^Mi plan/ }).click();
    cy.findByRole('checkbox', { name: /Movilidad para la espalda/ }).check();
    cy.progresoEs(100);
    cy.sinDesbordeHorizontal();
  });
});
