import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import ConsultationModal from './components/ConsultationModal';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import BuildingPage from './pages/BuildingPage';
import AboutPage from './pages/AboutPage';
import ContactsPage from './pages/ContactsPage';
import WorksPage from './pages/WorksPage';
import CasePage from './pages/CasePage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/catalog/:id" element={<BuildingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contacts" element={<ContactsPage />} />
            <Route path="/works" element={<WorksPage />} />
            <Route path="/works/:id" element={<CasePage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Routes>
        </main>
        <Footer />
        <AuthModal />
        <ConsultationModal />
      </BrowserRouter>
    </AuthProvider>
  );
}
