# Sound — API + Front

```
Sound/
├── api/     → API em ASP.NET Core 10 (banco CatalogoMusica, SQL Server)
└── front/   → Site em React + TypeScript + Vite
```

## 1. Banco de dados

- **Já tem o banco CatalogoMusica?** Rode `api/CatalogoMusica_Atualizacao_Sound.sql`. Ele só adiciona o que falta
  (áudio, playlists públicas, curtidas, biblioteca e histórico) e não apaga nada.
- **Banco novo?** Rode `api/CatalogoMusica.sql`.

## 2. API

1. Abra `api/CatalogoMusica.WebAPI/CatalogoMusica.WebAPI.slnx` no Visual Studio.
2. No `appsettings.json`, confira a connection string e preencha a seção `Cloudinary` (capas e áudios vão para lá).
3. Rode com o perfil **https** (F5). A API sobe em `https://localhost:7091` e o Swagger abre na raiz.
4. Login do admin: `admin@catalogo.com` / `Admin@123`.

## 3. Front

```bash
cd front
npm install
npm run dev
```

Abra `http://localhost:5173`. Se a API estiver em outro endereço, crie `front/.env` com:

```
VITE_API_URL=https://localhost:7091/api/
```

Na primeira vez, abra `https://localhost:7091/swagger` no navegador e aceite o certificado; senão o navegador bloqueia as chamadas do site para a API.

## 4. Colocando músicas para tocar

As músicas de exemplo do banco **não têm áudio**. Entre como admin → menu do usuário → **Gerenciar músicas** →
edite uma música e envie um arquivo MP3 (até 50 MB) em **Áudio**. A duração é preenchida sozinha.

## Regras de autenticação (seções 5 e 6)

| Ação | Visitante | Logado |
|---|---|---|
| Home, Explorar, buscar, ver artistas, álbuns e playlists públicas | ✅ | ✅ |
| Tocar, pausar, avançar, voltar | 🔒 abre o login | ✅ |
| Curtir / descurtir, salvar na biblioteca, criar playlist | 🔒 abre o login | ✅ |
| Biblioteca, Curtidas, Histórico, Perfil | 🔒 abre o login | ✅ |

Quando o visitante tenta algo restrito, o **painel de login abre na lateral**. Depois que ele entra, o painel fecha e a
ação pedida **é executada sozinha** (a música toca, a curtida é feita, etc.). Se ele fechar o painel sem entrar, nada acontece.

A API também protege isso: o endereço do áudio nunca aparece nas listagens públicas, só em
`POST /api/Musica/{id}/reproduzir`, que exige login.
