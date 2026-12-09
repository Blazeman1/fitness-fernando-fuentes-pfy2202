// FLUJO 1: explorar los entrenamientos (API REST) con filtros, búsqueda y orden.
describe('Explorar entrenamientos', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.findByRole('heading', { level: 1, name: '¿Qué entrenamos hoy?' }).should('be.visible');
  });

  it('lista cada entrenamiento con su título, duración y categoría', () => {
    cy.findByText('12 entrenamientos').should('be.visible');
    cy.get('main article').should('have.length', 12);

    cy.findByRole('link', { name: 'Carrera por intervalos' })
      .closest('article')
      .within(() => {
        cy.findByText('Cardio').should('be.visible');
        cy.contains('30 min').should('be.visible');
        cy.findByText('Intermedio').should('be.visible');
      });
    cy.title().should('eq', 'Entrenamientos · Pulso');
  });

  it('filtra por categoría y nivel (en la URL), busca, ordena y limpia', () => {
    cy.findByRole('button', { name: 'Fuerza' }).click();
    cy.findByRole('button', { name: 'Fuerza' }).should('have.attr', 'aria-pressed', 'true');
    cy.findByText('3 de 12 entrenamientos').should('be.visible');
    cy.findByLabelText('Nivel').select('Principiante');
    cy.get('main article').should('have.length', 1).and('contain', 'Cuerpo completo para principiantes');
    // Los filtros quedan en la URL: el enlace se puede compartir o guardar.
    cy.location('search').should('eq', '?categoria=Fuerza&nivel=Principiante');
    cy.reload();
    cy.get('main article').should('have.length', 1);

    // Sin coincidencias, la app ofrece una salida.
    cy.findByRole('searchbox', { name: 'Buscar entrenamiento' }).type('bicicleta');
    cy.findByText('Ningún entrenamiento coincide').should('be.visible');
    cy.findByRole('button', { name: 'Limpiar filtros' }).click();
    cy.findByText('12 entrenamientos').should('be.visible');
    cy.location('search').should('eq', '');

    // Búsqueda sin tildes y orden por duración.
    cy.findByRole('searchbox', { name: 'Buscar entrenamiento' }).type('ESPALDA');
    cy.get('main article').should('have.length', 2);
    cy.findByRole('searchbox', { name: 'Buscar entrenamiento' }).clear();
    cy.findByLabelText('Orden').select('Más cortos');
    cy.get('main article h3').first().should('have.text', 'Core en 15 minutos');
    cy.findByLabelText('Orden').select('Más largos');
    cy.get('main article h3').first().should('have.text', 'Bicicleta de resistencia');
  });
});
