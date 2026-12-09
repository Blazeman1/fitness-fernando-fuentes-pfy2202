import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ApolloProvider } from '@apollo/client/react';
import { crearClienteGraphQL } from './api/graphql';
import { PlanProvider } from './context/PlanContext';
import Layout from './components/layout/Layout';
import Inicio from './pages/Inicio';
import DetalleEntrenamiento from './pages/DetalleEntrenamiento';
import MiPlan from './pages/MiPlan';
import NoEncontrado from './pages/NoEncontrado';

// Rutas del sitio:
//   /                     Entrenamientos (API REST: GET /api/entrenamientos)
//   /entrenamientos/:id   Ficha (GET /api/entrenamientos/:id) + ejercicios y calorías (GraphQL)
//   /mi-plan              Plan semanal y progreso (GraphQL: ResumenPlan)
//   *                     404
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

// El árbol de rutas, separado del router: la app lo monta dentro de
// BrowserRouter y las pruebas dentro de MemoryRouter (con la ruta que quieran).
export function RutasApp() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="entrenamientos" element={<Navigate to="/" replace />} />
        <Route path="entrenamientos/:id" element={<DetalleEntrenamiento />} />
        <Route path="mi-plan" element={<MiPlan />} />
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  // Un cliente de Apollo por aplicación (useState: se crea una sola vez).
  const [clienteGraphQL] = useState(crearClienteGraphQL);

  return (
    <ApolloProvider client={clienteGraphQL}>
      <PlanProvider>
        <BrowserRouter basename={basename}>
          <RutasApp />
        </BrowserRouter>
      </PlanProvider>
    </ApolloProvider>
  );
}
