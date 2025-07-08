import { createBrowserRouter } from 'react-router-dom';
import App from './App';
import Dashboard from './pages/Dashboard';
import CallHistory from './pages/CallHistory';
import CallDetails from './pages/CallDetails';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: 'history',
        element: <CallHistory />,
      },
      {
        path: 'call/:id',
        element: <CallDetails />,
      },
    ],
  },
]);