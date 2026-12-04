using CatalogoMusica.WebAPI.Models;

namespace CatalogoMusica.WebAPI.Interfaces;

/// <summary>Músicas salvas na biblioteca pelo usuário.</summary>
public interface IBibliotecaRepository
{
    /// <summary>Músicas da coleção, das mais recentes para as mais antigas.</summary>
    Task<List<BibliotecaMusica>> Listar(int idUsuario);

    /// <summary>Só os IDs das músicas, para o front marcar os botões.</summary>
    Task<List<int>> ListarIds(int idUsuario);

    /// <summary>Adiciona a música. Se ela já estiver na coleção, não faz nada.</summary>
    Task Adicionar(int idUsuario, int idMusica);

    /// <summary>Remove a música. Retorna false se ela não estava na coleção.</summary>
    Task<bool> Remover(int idUsuario, int idMusica);
}
