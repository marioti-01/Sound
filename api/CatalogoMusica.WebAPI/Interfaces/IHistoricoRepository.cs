using CatalogoMusica.WebAPI.Models;

namespace CatalogoMusica.WebAPI.Interfaces;

public interface IHistoricoRepository
{
    Task Registrar(int idUsuario, int idMusica);

    /// <summary>Últimas reproduções, das mais recentes para as mais antigas.</summary>
    Task<List<Historico>> Listar(int idUsuario, int limite = 50);

    Task Limpar(int idUsuario);
}
