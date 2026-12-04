import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AuthModal from "./components/AuthModal";
import { AuthProvider } from "./context/AuthContext";
import { ColecaoProvider } from "./context/ColecaoContext";
import { PlayerProvider } from "./context/PlayerContext";
import { ToastProvider } from "./context/ToastContext";
import Album from "./pages/Album";
import Artista from "./pages/Artista";
import Biblioteca from "./pages/Biblioteca";
import Curtidas from "./pages/Curtidas";
import Entrar from "./pages/Entrar";
import Explore from "./pages/Explore";
import Historico from "./pages/Historico";
import Home from "./pages/Home";
import NaoEncontrada from "./pages/NaoEncontrada";
import Perfil from "./pages/Perfil";
import Playlist from "./pages/Playlist";
import AdminCatalogo from "./pages/admin/AdminCatalogo";
import AdminMusicas from "./pages/admin/AdminMusicas";

export default function App() {
    return (
        <BrowserRouter>
            <ToastProvider>
                <AuthProvider>
                    <ColecaoProvider>
                        <PlayerProvider>
                            <Routes>
                                {/* Públicas: visitantes navegam à vontade */}
                                <Route path="/" element={<Navigate to="/home" replace />} />
                                <Route path="/home" element={<Home />} />
                                <Route path="/explorar" element={<Explore />} />
                                <Route path="/artista/:id" element={<Artista />} />
                                <Route path="/album/:idArtista/:nome" element={<Album />} />
                                <Route path="/playlist/:id" element={<Playlist />} />
                                <Route path="/entrar" element={<Entrar />} />

                                {/* Pessoais: abrem o login se o visitante tentar acessar */}
                                <Route path="/biblioteca" element={<Biblioteca />} />
                                <Route path="/curtidas" element={<Curtidas />} />
                                <Route path="/historico" element={<Historico />} />
                                <Route path="/perfil" element={<Perfil />} />

                                {/* Administrador */}
                                <Route path="/admin/musicas" element={<AdminMusicas />} />
                                <Route path="/admin/catalogo" element={<AdminCatalogo />} />

                                <Route path="*" element={<NaoEncontrada />} />
                            </Routes>
                            <AuthModal />
                        </PlayerProvider>
                    </ColecaoProvider>
                </AuthProvider>
            </ToastProvider>
        </BrowserRouter>
    );
}
