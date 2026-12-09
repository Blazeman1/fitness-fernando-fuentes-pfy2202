// FLUJO 2: ver el detalle de un entrenamiento (ficha REST + ejercicios GraphQL).
describe('Detalle de un entrenamiento', () => {
  it('desde el listado abre la ficha con ejercicios, repeticiones y calorías', () => {
    cy.visit('/');
    cy.findByRole('link', { name: 'Fuerza: tren superior' }).click();

    cy.location('pathname').should('eq', '/entrenamientos/fuerza-tren-superior');
    cy.findByRole('heading', { level: 1, name: 'Fuerza: tren superior' }).should('be.visible');
    cy.findByText('Fuerza y masa muscular').should('be.visible');
    cy.title().should('eq', 'Fuerza: tren superior · Pulso');

    // Datos de la API GraphQL.
    cy.findAllByTestId('ejercicio').should('have.length', 5);
    cy.findAllByTestId('ejercicio')
      .first()
      .within(() => {
        cy.findByText('Press de banca con mancuernas').should('be.visible');
        cy.findByText('4 × 10 rep.').should('be.visible');
        cy.findByText('1 min 30 s').should('be.visible');
        cy.findByText('45 kcal').should('be.visible');
      });
    cy.get('dl[aria-label="Resumen del entrenamiento"]').within(() => {
      cy.contains('dd', '45 min').should('be.visible');
      cy.contains('dd', '170 kcal').should('be.visible');
      cy.contains('dd', '17').should('be.visible');
    });
    cy.findByRole('heading', { name: 'Equipamiento' }).parent().should('contain', 'Mancuernas');

    // La miga de pan vuelve al listado.
    cy.findByRole('navigation', { name: 'Ruta de navegación' }).findByRole('link', { name: 'Entrenamientos' }).click();
    cy.location('pathname').should('eq', '/');
    cy.get('main article').should('have.length', 12);
  });

  it('los ejercicios por tiempo muestran series por duración', () => {
    cy.visit('/entrenamientos/carrera-intervalos');
    cy.findAllByTestId('ejercicio').should('have.length', 4);
    cy.findAllByTestId('ejercicio')
      .eq(1)
      .within(() => {
        cy.findByText('Tramo rápido').should('be.visible');
        cy.findByText('Tiempo').should('be.visible');
        cy.findByText('6 × 1 min').should('be.visible');
        cy.findByText('120 kcal').should('be.visible');
      });
    cy.get('dl[aria-label="Resumen del entrenamiento"]').should('contain', '300 kcal');
  });
});
