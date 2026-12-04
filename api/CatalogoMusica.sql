-- Banco do Sound. Para um banco que já existe, use CatalogoMusica_Atualizacao_Sound.sql.
CREATE DATABASE CatalogoMusica;
GO


USE CatalogoMusica;
GO






CREATE TABLE Usuario (
    IdUsuario   INT IDENTITY(1,1) NOT NULL,
    Nome        VARCHAR(100) NOT NULL,
    Email       VARCHAR(50)  NOT NULL,
    Senha       VARCHAR(255) NOT NULL,              
    TipoUsuario VARCHAR(20)  NOT NULL,
    Ativo       BIT          NOT NULL CONSTRAINT DF_Usuario_Ativo DEFAULT 1,


    CONSTRAINT PK_Usuario PRIMARY KEY (IdUsuario),
    CONSTRAINT UQ_Usuario_Email UNIQUE (Email),                                  
    CONSTRAINT CK_Usuario_Tipo CHECK (TipoUsuario IN ('Admin', 'Comum'))
);
GO


CREATE TABLE Artista (
    IdArtista INT IDENTITY(1,1) NOT NULL,
    Nome      VARCHAR(100) NOT NULL,


    CONSTRAINT PK_Artista PRIMARY KEY (IdArtista),
    CONSTRAINT UQ_Artista_Nome UNIQUE (Nome)
);
GO


CREATE TABLE Genero (
    IdGenero INT IDENTITY(1,1) NOT NULL,
    Nome     VARCHAR(50) NOT NULL,


    CONSTRAINT PK_Genero PRIMARY KEY (IdGenero),
    CONSTRAINT UQ_Genero_Nome UNIQUE (Nome)                                      
);
GO


CREATE TABLE Musica (
    IdMusica       INT IDENTITY(1,1) NOT NULL,                                   
    Titulo         VARCHAR(100) NOT NULL,                                       
    IdArtista      INT          NOT NULL,                                       
    Album          VARCHAR(100) NULL,                                           
    DataLancamento DATE         NOT NULL,                                        
    Duracao        INT          NOT NULL,                                        
    ImagemCapa     VARCHAR(MAX) NULL,
    ArquivoAudio   VARCHAR(MAX) NULL,


    CONSTRAINT PK_Musica PRIMARY KEY (IdMusica),
    CONSTRAINT FK_Musica_Artista FOREIGN KEY (IdArtista) REFERENCES Artista (IdArtista),
    CONSTRAINT CK_Musica_Duracao CHECK (Duracao > 0),                           
    CONSTRAINT CK_Musica_DataLancamento CHECK (DataLancamento >= '1860-01-01')   
);
GO


CREATE TABLE MusicaGenero (
    IdGenero INT NOT NULL,
    IdMusica INT NOT NULL,


    CONSTRAINT PK_MusicaGenero PRIMARY KEY (IdGenero, IdMusica),
    CONSTRAINT FK_MusicaGenero_Genero FOREIGN KEY (IdGenero) REFERENCES Genero (IdGenero),
    CONSTRAINT FK_MusicaGenero_Musica FOREIGN KEY (IdMusica) REFERENCES Musica (IdMusica)
        ON DELETE CASCADE                                                        
);
GO


CREATE TABLE Playlist (
    IdPlaylist  INT IDENTITY(1,1) NOT NULL,
    IdUsuario   INT          NOT NULL,                                           
    Nome        VARCHAR(100) NOT NULL,                                          
    Descricao   VARCHAR(255) NULL,
    DataCriacao DATETIME2    NOT NULL CONSTRAINT DF_Playlist_DataCriacao DEFAULT SYSDATETIME(),
    Publica     BIT          NOT NULL CONSTRAINT DF_Playlist_Publica DEFAULT 0,


    CONSTRAINT PK_Playlist PRIMARY KEY (IdPlaylist),
    CONSTRAINT FK_Playlist_Usuario FOREIGN KEY (IdUsuario) REFERENCES Usuario (IdUsuario),
    CONSTRAINT UQ_Playlist_Usuario_Nome UNIQUE (IdUsuario, Nome)                 
);
GO


CREATE TABLE PlaylistMusica (
    IdPlaylist INT NOT NULL,
    IdMusica   INT NOT NULL,
    Posicao    INT NOT NULL,                                                     
    DataAdicao DATETIME2 NOT NULL CONSTRAINT DF_PlaylistMusica_DataAdicao DEFAULT SYSDATETIME(),


    CONSTRAINT PK_PlaylistMusica PRIMARY KEY (IdPlaylist, IdMusica),             
    CONSTRAINT UQ_PlaylistMusica_Posicao UNIQUE (IdPlaylist, Posicao),
    CONSTRAINT CK_PlaylistMusica_Posicao CHECK (Posicao > 0),
    CONSTRAINT FK_PlaylistMusica_Playlist FOREIGN KEY (IdPlaylist) REFERENCES Playlist (IdPlaylist)
        ON DELETE CASCADE,                                                       
    CONSTRAINT FK_PlaylistMusica_Musica FOREIGN KEY (IdMusica) REFERENCES Musica (IdMusica)
        ON DELETE CASCADE                                                        
);
GO




CREATE TABLE FilaReproducao (
    IdFila     INT IDENTITY(1,1) NOT NULL,
    IdUsuario  INT NOT NULL,
    IdMusica   INT NOT NULL,
    Posicao    INT NOT NULL,
    DataAdicao DATETIME2 NOT NULL CONSTRAINT DF_FilaReproducao_DataAdicao DEFAULT SYSDATETIME(),


    CONSTRAINT PK_FilaReproducao PRIMARY KEY (IdFila),
    CONSTRAINT UQ_FilaReproducao_Posicao UNIQUE (IdUsuario, Posicao),
    CONSTRAINT CK_FilaReproducao_Posicao CHECK (Posicao > 0),
    CONSTRAINT FK_FilaReproducao_Usuario FOREIGN KEY (IdUsuario) REFERENCES Usuario (IdUsuario),
    CONSTRAINT FK_FilaReproducao_Musica FOREIGN KEY (IdMusica) REFERENCES Musica (IdMusica)
        ON DELETE CASCADE                                                      
);
GO






CREATE TABLE Curtida (
    IdUsuario   INT       NOT NULL,
    IdMusica    INT       NOT NULL,
    DataCurtida DATETIME2 NOT NULL CONSTRAINT DF_Curtida_Data DEFAULT SYSDATETIME(),

    CONSTRAINT PK_Curtida PRIMARY KEY (IdUsuario, IdMusica),
    CONSTRAINT FK_Curtida_Usuario FOREIGN KEY (IdUsuario) REFERENCES Usuario (IdUsuario),
    CONSTRAINT FK_Curtida_Musica  FOREIGN KEY (IdMusica)  REFERENCES Musica (IdMusica) ON DELETE CASCADE
);
GO


CREATE TABLE BibliotecaMusica (
    IdUsuario  INT       NOT NULL,
    IdMusica   INT       NOT NULL,
    DataAdicao DATETIME2 NOT NULL CONSTRAINT DF_BibliotecaMusica_Data DEFAULT SYSDATETIME(),

    CONSTRAINT PK_BibliotecaMusica PRIMARY KEY (IdUsuario, IdMusica),
    CONSTRAINT FK_BibliotecaMusica_Usuario FOREIGN KEY (IdUsuario) REFERENCES Usuario (IdUsuario),
    CONSTRAINT FK_BibliotecaMusica_Musica  FOREIGN KEY (IdMusica)  REFERENCES Musica (IdMusica) ON DELETE CASCADE
);
GO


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


CREATE INDEX IX_Musica_Titulo    ON Musica (Titulo);
CREATE INDEX IX_Musica_IdArtista ON Musica (IdArtista);
CREATE INDEX IX_MusicaGenero_IdMusica ON MusicaGenero (IdMusica);
CREATE INDEX IX_Playlist_IdUsuario ON Playlist (IdUsuario);
CREATE INDEX IX_PlaylistMusica_IdMusica ON PlaylistMusica (IdMusica);
CREATE INDEX IX_FilaReproducao_IdMusica ON FilaReproducao (IdMusica);
CREATE INDEX IX_Curtida_IdMusica ON Curtida (IdMusica);
CREATE INDEX IX_BibliotecaMusica_IdMusica ON BibliotecaMusica (IdMusica);
CREATE INDEX IX_Historico_Usuario_Data ON Historico (IdUsuario, DataReproducao);
CREATE INDEX IX_Historico_IdMusica ON Historico (IdMusica);
GO








INSERT INTO Usuario (Nome, Email, Senha, TipoUsuario)
VALUES ('Administrador', 'admin@catalogo.com', '', 'Admin');


INSERT INTO Genero (Nome)
VALUES ('Rock'), ('Pop'), ('MPB'), ('Samba'), ('Hip Hop'),
       ('Eletrônica'), ('Sertanejo'), ('Jazz'), ('Clássica'), ('Reggae');


INSERT INTO Artista (Nome)
VALUES ('Queen'), ('Djavan');


INSERT INTO Musica (Titulo, IdArtista, Album, DataLancamento, Duracao)
VALUES ('Bohemian Rhapsody', 1, 'A Night at the Opera', '1975-10-31', 354),
       ('Oceano',            2, 'Djavan',               '1989-01-01', 235);


INSERT INTO MusicaGenero (IdGenero, IdMusica)
VALUES (1, 1), (3, 2);
GO


INSERT INTO Playlist (IdUsuario, Nome, Descricao, Publica)
VALUES (1, 'Favoritas', 'Minhas músicas preferidas', 0),
       (1, 'Clássicos do Rock', 'Os hinos que nunca saem de moda', 1),
       (1, 'Brasilidades', 'MPB, samba e o melhor da música brasileira', 1);


INSERT INTO PlaylistMusica (IdPlaylist, IdMusica, Posicao)
VALUES (1, 1, 1), (1, 2, 2),
       (2, 1, 1),
       (3, 2, 1);


INSERT INTO FilaReproducao (IdUsuario, IdMusica, Posicao)
VALUES (1, 2, 1), (1, 1, 2);
GO
