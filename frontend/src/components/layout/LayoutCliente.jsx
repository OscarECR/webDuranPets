import { Outlet } from 'react-router-dom';
import Layout from './Layout';

export default function LayoutCliente() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}
