using CatalogoMusica.WebAPI.Models;

namespace CatalogoMusica.WebAPI.Interfaces;

/// <summary>Linha de álbum calculada a partir das músicas.</summary>
public record AlbumResumo(string Nome, int IdArtista, string NomeArtista, string? Capa, DateOnly PrimeiroLancamento, int QuantidadeMusicas);

public interface IMusicaRepository
{
    /// <summary>Lista paginada. "busca" procura no título ou no nome do artista (RF05); "idGenero" filtra (RF04).</summary>
    /// <summary>"ordenar": "titulo" (padrão), "recentes" (últimas cadastradas) ou "lancamento" (mais novas primeiro).</summary>
    Task<(List<Musica> musicas, int total)> ListarPaginado(int pagina = 1, int tamanhoPagina = 10, string? busca = null,
        int? idGenero = null, int? idArtista = null, string? ordenar = null);
    Task<Musica?> BuscarPorId(int id);
    Task<bool> Existe(int id);

    /// <summary>URL do áudio, ou null se a música não existir ou não tiver áudio.</summary>
    Task<string?> BuscarAudio(int id);

    /// <summary>Álbuns: as músicas agrupadas pelo nome do álbum e pelo artista.</summary>
    Task<List<AlbumResumo>> ListarAlbuns(string? busca = null, int? idArtista = null, int limite = 50);

    /// <summary>Músicas de um álbum, ou lista vazia se ele não existir.</summary>
    Task<List<Musica>> BuscarAlbum(int idArtista, string nome);
    Task Cadastrar(Musica musica);
    Task Atualizar(int id, Musica musica, List<Genero> generos);

    /// <summary>Exclui a música e reorganiza as posições das playlists e filas afetadas (RN22 / RN17).</summary>
    Task Excluir(int id);
}
