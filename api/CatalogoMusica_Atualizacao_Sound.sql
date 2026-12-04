-- =====================================================================
-- ATUALIZAÇÃO DO BANCO CatalogoMusica PARA O SOUND
-- Rode este script UMA VEZ no banco que você já tem. Ele não apaga nada
-- e pode ser rodado de novo sem dar erro (cada parte confere se já existe).
-- =====================================================================

USE CatalogoMusica;
GO

-- 1) Áudio das músicas (URL do arquivo no Cloudinary ou em outro lugar)
IF COL_LENGTH('Musica', 'ArquivoAudio') IS NULL
    ALTER TABLE Musica ADD ArquivoAudio VARCHAR(MAX) NULL;
GO

-- 2) Playlists públicas (qualquer visitante pode ver)
IF COL_LENGTH('Playlist', 'Publica') IS NULL
    ALTER TABLE Playlist ADD Publica BIT NOT NULL CONSTRAINT DF_Playlist_Publica DEFAULT 0;
GO

-- 3) Curtidas
IF OBJECT_ID('Curtida') IS NULL
CREATE TABLE Curtida (
    IdUsuario   INT       NOT NULL,
    IdMusica    INT       NOT NULL,
    DataCurtida DATETIME2 NOT NULL CONSTRAINT DF_Curtida_Data DEFAULT SYSDATETIME(),

    CONSTRAINT PK_Curtida PRIMARY KEY (IdUsuario, IdMusica),
    CONSTRAINT FK_Curtida_Usuario FOREIGN KEY (IdUsuario) REFERENCES Usuario (IdUsuario),
    CONSTRAINT FK_Curtida_Musica  FOREIGN KEY (IdMusica)  REFERENCES Musica (IdMusica) ON DELETE CASCADE
);
GO

-- 4) Biblioteca (músicas salvas)
IF OBJECT_ID('BibliotecaMusica') IS NULL
CREATE TABLE BibliotecaMusica (
    IdUsuario  INT       NOT NULL,
    IdMusica   INT       NOT NULL,
    DataAdicao DATETIME2 NOT NULL CONSTRAINT DF_BibliotecaMusica_Data DEFAULT SYSDATETIME(),

    CONSTRAINT PK_BibliotecaMusica PRIMARY KEY (IdUsuario, IdMusica),
    CONSTRAINT FK_BibliotecaMusica_Usuario FOREIGN KEY (IdUsuario) REFERENCES Usuario (IdUsuario),
    CONSTRAINT FK_BibliotecaMusica_Musica  FOREIGN KEY (IdMusica)  REFERENCES Musica (IdMusica) ON DELETE CASCADE
);
GO

-- 5) Histórico de reprodução
IF OBJECT_ID('Historico') IS NULL
CREATE TABLE Historico (
    IdHistorico    INT IDENTITY(1,1) NOT NULL,
    IdUsuario      INT       NOT NULL,
    IdMusica       INT       NOT NULL,
    DataReproducao DATETIME2 NOT NULL CONSTRAINT DF_Historico_Data DEFAULT SYSDATETIME(),

    CONSTRAINT PK_Historico PRIMARY KEY (IdHistorico),
    CONSTRAINT FK_Historico_Usuario FOREIGN KEY (IdUsuario) REFERENCES Usuario (IdUsuario),
    CONSTRAINT FK_Historico_Musica  FOREIGN KEY (IdMusica)  REFERENCES Musica (IdMusica) ON DELETE CASCADE
);
GO

-- 6) Índices
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Curtida_IdMusica')
    CREATE INDEX IX_Curtida_IdMusica ON Curtida (IdMusica);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_BibliotecaMusica_IdMusica')
    CREATE INDEX IX_BibliotecaMusica_IdMusica ON BibliotecaMusica (IdMusica);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Historico_Usuario_Data')
    CREATE INDEX IX_Historico_Usuario_Data ON Historico (IdUsuario, DataReproducao);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Historico_IdMusica')
    CREATE INDEX IX_Historico_IdMusica ON Historico (IdMusica);
GO

-- 7) Playlists públicas de exemplo (do primeiro admin), montadas com as músicas que já existem
DECLARE @IdAdmin INT = (SELECT TOP 1 IdUsuario FROM Usuario WHERE TipoUsuario = 'Admin' ORDER BY IdUsuario);
DECLARE @IdPlaylist INT;

IF @IdAdmin IS NOT NULL AND NOT EXISTS (SELECT 1 FROM Playlist WHERE IdUsuario = @IdAdmin AND Nome = 'Clássicos do Rock')
BEGIN
    INSERT INTO Playlist (IdUsuario, Nome, Descricao, Publica)
    VALUES (@IdAdmin, 'Clássicos do Rock', 'Os hinos que nunca saem de moda', 1);
    SET @IdPlaylist = SCOPE_IDENTITY();

    INSERT INTO PlaylistMusica (IdPlaylist, IdMusica, Posicao)
    SELECT @IdPlaylist, m.IdMusica, ROW_NUMBER() OVER (ORDER BY m.Titulo)
    FROM Musica m
    WHERE EXISTS (SELECT 1 FROM MusicaGenero mg JOIN Genero g ON g.IdGenero = mg.IdGenero
                  WHERE mg.IdMusica = m.IdMusica AND g.Nome = 'Rock');
END

IF @IdAdmin IS NOT NULL AND NOT EXISTS (SELECT 1 FROM Playlist WHERE IdUsuario = @IdAdmin AND Nome = 'Brasilidades')
BEGIN
    INSERT INTO Playlist (IdUsuario, Nome, Descricao, Publica)
    VALUES (@IdAdmin, 'Brasilidades', 'MPB, samba e o melhor da música brasileira', 1);
    SET @IdPlaylist = SCOPE_IDENTITY();

    INSERT INTO PlaylistMusica (IdPlaylist, IdMusica, Posicao)
    SELECT @IdPlaylist, m.IdMusica, ROW_NUMBER() OVER (ORDER BY m.Titulo)
    FROM Musica m
    WHERE EXISTS (SELECT 1 FROM MusicaGenero mg JOIN Genero g ON g.IdGenero = mg.IdGenero
                  WHERE mg.IdMusica = m.IdMusica AND g.Nome IN ('MPB', 'Samba', 'Sertanejo'));
END

IF @IdAdmin IS NOT NULL AND NOT EXISTS (SELECT 1 FROM Playlist WHERE IdUsuario = @IdAdmin AND Nome = 'Novidades no Sound')
BEGIN
    INSERT INTO Playlist (IdUsuario, Nome, Descricao, Publica)
    VALUES (@IdAdmin, 'Novidades no Sound', 'As últimas músicas que chegaram', 1);
    SET @IdPlaylist = SCOPE_IDENTITY();

    INSERT INTO PlaylistMusica (IdPlaylist, IdMusica, Posicao)
    SELECT TOP 10 @IdPlaylist, m.IdMusica, ROW_NUMBER() OVER (ORDER BY m.IdMusica DESC)
    FROM Musica m
    ORDER BY m.IdMusica DESC;
END
GO

-- Conferência
SELECT IdPlaylist, Nome, Publica FROM Playlist;
GO
