import { Outlet } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { ToastContainer } from '../components/ToastContainer';

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#18201B]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}
