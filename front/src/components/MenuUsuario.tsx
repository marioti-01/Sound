import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function MenuUsuario() {
    const { usuario, ehAdmin, sair } = useAuth();
    const navigate = useNavigate();
    const [aberto, setAberto] = useState(false);
    const caixa = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!aberto) return;
        const fechar = (e: MouseEvent) => { if (!caixa.current?.contains(e.target as Node)) setAberto(false); };
        document.addEventListener("mousedown", fechar);
        return () => document.removeEventListener("mousedown", fechar);
    }, [aberto]);

    if (!usuario) return null;
    const iniciais = usuario.nome.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

    return (
        <div className="menu-usuario" ref={caixa}>
            <button type="button" className="usuario-btn" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>
                <span className="avatar">{iniciais}</span>
                <span className="usuario-nome">{usuario.nome.split(" ")[0]}</span>
                <i className="fa-solid fa-chevron-down" />
            </button>
            {aberto && (
                <div className="popover popover-usuario" role="menu">
                    <div className="popover-cabecalho">
                        <b>{usuario.nome}</b>
                        <small>{usuario.email}</small>
                    </div>
                    <Link role="menuitem" to="/perfil" onClick={() => setAberto(false)}><i className="fa-regular fa-user" /> Meu perfil</Link>
                    <Link role="menuitem" to="/biblioteca" onClick={() => setAberto(false)}><i className="fa-solid fa-music" /> Sua biblioteca</Link>
                    {ehAdmin && (
                        <>
                            <div className="popover-sep" />
                            <Link role="menuitem" to="/admin/musicas" onClick={() => setAberto(false)}><i className="fa-solid fa-sliders" /> Gerenciar músicas</Link>
                            <Link role="menuitem" to="/admin/catalogo" onClick={() => setAberto(false)}><i className="fa-solid fa-tags" /> Artistas e gêneros</Link>
                        </>
                    )}
                    <div className="popover-sep" />
                    <button role="menuitem" className="popover-perigo" onClick={async () => { setAberto(false); await sair(); navigate("/home"); }}>
                        <i className="fa-solid fa-right-from-bracket" /> Sair
                    </button>
                </div>
            )}
        </div>
    );
}
