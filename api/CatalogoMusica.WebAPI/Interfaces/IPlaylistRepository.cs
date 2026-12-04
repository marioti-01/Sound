using CatalogoMusica.WebAPI.Models;

namespace CatalogoMusica.WebAPI.Interfaces;

/// <summary>
/// Todas as consultas recebem o IdUsuario dono da playlist (RN14):
/// playlist de outro usuário se comporta como inexistente.
/// </summary>
public interface IPlaylistRepository
{
    Task<List<Playlist>> ListarDoUsuario(int idUsuario);
    Task<Playlist?> BuscarDoUsuario(int idPlaylist, int idUsuario);

    /// <summary>Busca a playlist de qualquer dono (o controller decide se o visitante pode ver).</summary>
    Task<Playlist?> BuscarPorId(int idPlaylist);

    /// <summary>Playlists públicas de todos os usuários, das mais novas para as mais antigas.</summary>
    Task<List<Playlist>> ListarPublicas(int limite = 24, string? busca = null);
    Task<bool> PertenceAoUsuario(int idPlaylist, int idUsuario);
    Task<bool> NomeEmUso(int idUsuario, string nome, int? ignorarId = null);
    Task Cadastrar(Playlist playlist);
    Task Atualizar(int idPlaylist, string nome, string? descricao, bool publica);
    Task Excluir(int idPlaylist);

    Task<bool> ContemMusica(int idPlaylist, int idMusica);
    Task AdicionarMusica(int idPlaylist, int idMusica);
    Task<bool> RemoverMusica(int idPlaylist, int idMusica);

    /// <summary>Retorna false se a lista não tiver exatamente as músicas atuais da playlist.</summary>
    Task<bool> Reordenar(int idPlaylist, IReadOnlyList<int> idsMusicas);
}
