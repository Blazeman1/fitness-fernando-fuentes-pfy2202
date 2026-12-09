// Comandos propios de Cypress para acciones que se repiten en varias pruebas.

// Abre el panel "Simulador de API" (esquina inferior derecha) y elige cómo
// responde el servidor simulado: 'Normal', 'Servidor lento', 'Error 500'...
Cypress.Commands.add('elegirEscenario', (nombre) => {
  cy.contains('summary', 'Simulador de API').click();
  cy.findByRole('button', { name: nombre }).click();
});

// Verifica que la página no obligue a desplazarse hacia el lado.
Cypress.Commands.add('sinDesbordeHorizontal', () => {
  cy.document().then((doc) => {
    expect(doc.documentElement.scrollWidth, 'ancho del contenido').to.be.at.most(doc.documentElement.clientWidth);
  });
});

// En la ficha de un entrenamiento: elige el día y lo agrega al plan.
Cypress.Commands.add('agregarAlPlan', (dia) => {
  cy.findByRole('form', { name: 'Agregar a mi plan' }).within(() => {
    cy.findByLabelText('Día de la semana').select(dia);
    cy.findByRole('button', { name: 'Agregar al plan' }).click();
  });
});

// Verifica el progreso semanal que muestra "Mi plan" (barra y porcentaje).
Cypress.Commands.add('progresoEs', (porcentaje) => {
  cy.findByRole('progressbar').should('have.attr', 'aria-valuenow', String(porcentaje));
  cy.contains(`${porcentaje} %`).should('be.visible');
});
