# Sound — Front

React 19 + TypeScript + Vite. Consome a API CatalogoMusica.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera a pasta dist/
npm run lint
```

Endereço da API: `VITE_API_URL` no arquivo `.env` (padrão: `https://localhost:7091/api/`).

## Estrutura

- `src/api/` – chamadas à API (axios)
- `src/context/` – `AuthContext` (login + ação pendente), `PlayerContext` (player e fila), `ColecaoContext` (curtidas, biblioteca, playlists), `ToastContext` (avisos)
- `src/components/` – layout (`AppShell`), `Player`, `FilaLateral`, `AuthModal`, linhas e cartões de música
- `src/pages/` – Home, Explorar, Artista, Álbum, Playlist, Biblioteca, Curtidas, Histórico, Perfil, Entrar e `admin/`

## Ação pendente (login inteligente)

Toda ação restrita passa por `exigirLogin(acao)` do `AuthContext`: logado, executa na hora; visitante, guarda a ação,
abre o painel de login e executa depois que ele entrar. Fechar o painel descarta a ação.
