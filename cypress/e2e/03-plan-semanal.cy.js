// FLUJO 3: armar el plan semanal, seguirlo (marcar completadas) y conservarlo.
describe('Plan semanal', () => {
  it('agrega entrenamientos a distintos días y suma tiempo y calorías', () => {
    cy.visit('/entrenamientos/yoga-matinal');
    cy.agregarAlPlan('Lunes');
    cy.contains('[role="status"]', '«Yoga para empezar el día» agregado a tu plan del lunes.').should('be.visible');
    cy.findByRole('button', { name: 'Ya está el lunes' }).should('be.disabled');

    cy.findByRole('navigation', { name: 'Principal' }).findByRole('link', { name: 'Entrenamientos' }).click();
    cy.findByRole('link', { name: 'HIIT exprés de 20 minutos' }).click();
    cy.agregarAlPlan('Miércoles');
    cy.findByRole('link', { name: 'Mi plan (2 por completar)' }).click();

    cy.findByRole('heading', { level: 1, name: 'Mi plan' }).should('be.visible');
    cy.get('main h3').then(($dias) =>
      expect([...$dias].map((d) => d.textContent)).to.deep.equal(['Lunes', 'Miércoles'])
    );
    cy.findAllByTestId('sesion').should('have.length', 2);
    cy.contains('dt', 'Tiempo').next().should('contain', '45 min');
    cy.contains('dt', 'Calorías').next().should('contain', '255 kcal'); // 55 + 200, por GraphQL
    cy.progresoEs(0);
  });

  it('marca sesiones como completadas, conserva el avance al recargar y permite quitar y vaciar', () => {
    cy.visit('/entrenamientos/core-15');
    cy.agregarAlPlan('Martes');
    cy.visit('/entrenamientos/caminata-rapida');
    cy.agregarAlPlan('Martes');
    cy.agregarAlPlan('Sábado');
    cy.visit('/mi-plan');

    cy.findAllByTestId('sesion').should('have.length', 3);
    cy.findByRole('checkbox', { name: /Core en 15 minutos/ }).check();
    cy.progresoEs(33);
    cy.contains('dt', 'Calorías').next().should('contain', '490 kcal').and('contain', '50 kcal quemadas');
    cy.findByRole('link', { name: 'Mi plan (2 por completar)' }).should('be.visible');

    // El plan vive en localStorage: sobrevive a una recarga.
    cy.reload();
    cy.findByRole('checkbox', { name: /Core en 15 minutos/ }).should('be.checked');
    cy.progresoEs(33);

    cy.findByRole('button', { name: 'Quitar Caminata rápida del sábado' }).click();
    cy.findAllByTestId('sesion').should('have.length', 2);
    cy.progresoEs(50);
    cy.findByRole('button', { name: 'Reiniciar semana' }).click();
    cy.progresoEs(0);

    cy.findByRole('button', { name: 'Vaciar plan' }).click();
    cy.findByText('Tu plan está vacío').should('be.visible');
    cy.findByRole('link', { name: 'Explorar entrenamientos' }).click();
    cy.location('pathname').should('eq', '/');
  });
});
