# CatalogoMusica.WebAPI

API REST do Sound (ASP.NET Core 10 + EF Core + SQL Server + JWT), usando o banco CatalogoMusica.

## Como rodar

1. Banco novo: rode `CatalogoMusica.sql`. Banco que já existe: rode `CatalogoMusica_Atualizacao_Sound.sql`.
2. Confira a connection string em `CatalogoMusica.WebAPI/appsettings.json`.
3. Preencha a seção `Cloudinary` para enviar capas e áudios das músicas.
4. Rode o projeto. O Swagger abre na raiz (`https://localhost:7091`).
5. Login inicial: `admin@catalogo.com` / `Admin@123` (definido em `AdminInicial:Senha`).
   Troque a senha depois em `PUT /api/Usuario/perfil`.

As consultas do catálogo são públicas; tocar música e os recursos pessoais exigem token. No Swagger, clique em **Authorize** e cole o token.

## Endpoints

Público = visitante (sem token) pode usar.

| Método | Rota | Quem |
|---|---|---|
| POST | /api/Login | público |
| POST | /api/Login/sair | logado |
| POST | /api/Usuario/cadastro | público (cria conta Comum) |
| GET / PUT | /api/Usuario/perfil | logado |
| GET / POST | /api/Usuario | Admin |
| PUT | /api/Usuario/{id} · PATCH /api/Usuario/{id}/desativar · /ativar | Admin |
| GET | /api/Musica?pagina=&tamanhoPagina=&busca=&idGenero=&idArtista=&ordenar=titulo\|recentes\|lancamento | público |
| GET | /api/Musica/{id} | público |
| POST | /api/Musica/{id}/reproduzir → `{ audioUrl }` (grava no histórico) | logado |
| POST / PUT / DELETE | /api/Musica, /api/Musica/{id} (multipart: capa e áudio) | Admin |
| GET | /api/Artista?busca=, /api/Artista/{id} | público |
| POST / PUT | /api/Artista, /api/Artista/{id} | Admin |
| GET | /api/Genero, /api/Genero/{id} | público |
| POST / PUT | /api/Genero, /api/Genero/{id} | Admin |
| GET | /api/Album?busca=&idArtista=&limite= | público |
| GET | /api/Album/{idArtista}/{nome} | público |
| GET | /api/Playlist/publicas?limite=&busca= | público |
| GET | /api/Playlist/{id} | público se a playlist for pública; senão, só o dono |
| GET / POST | /api/Playlist (minhas playlists / criar, com `publica`) | logado |
| PUT / DELETE | /api/Playlist/{id} | dono |
| POST / DELETE | /api/Playlist/{id}/musicas, /api/Playlist/{id}/musicas/{idMusica} | dono |
| PUT | /api/Playlist/{id}/musicas/ordem `{ "ids": [...] }` | dono |
| GET | /api/Curtida, /api/Curtida/ids | logado |
| POST / DELETE | /api/Curtida/{idMusica} | logado |
| GET | /api/Biblioteca, /api/Biblioteca/ids | logado |
| POST / DELETE | /api/Biblioteca/{idMusica} | logado |
| GET / DELETE | /api/Historico | logado |
| GET / POST / PUT / DELETE | /api/Fila... (fila de reprodução salva no servidor) | logado |

Erros voltam como `{ "mensagem": "..." }` (ou a lista de erros de validação do ASP.NET em caso de 400 por campo inválido).

## Observações

- Duração da música é em **segundos**. Datas no formato `AAAA-MM-DD`.
- Áudio: MP3, WAV, OGG, M4A, AAC ou FLAC, até 50 MB (no Cloudinary fica como recurso "video").
- O logout guarda o token encerrado em memória; se a API reiniciar, ele expira normalmente pelo `Jwt:ExpirationMinutes`.
- Não guarde segredos reais (Cloudinary, senha do banco) no Git: use `dotnet user-secrets` em produção.
