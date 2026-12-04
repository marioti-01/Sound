using CatalogoMusica.WebAPI.Context;
using CatalogoMusica.WebAPI.Interfaces;
using CatalogoMusica.WebAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace CatalogoMusica.WebAPI.Repositories;

public class HistoricoRepository : IHistoricoRepository
{
    private readonly CatalogoMusicaContext _context;

    public HistoricoRepository(CatalogoMusicaContext context)
    {
        _context = context;
    }

    public async Task Registrar(int idUsuario, int idMusica)
    {
        await _context.Historico.AddAsync(new Historico { IdUsuario = idUsuario, IdMusica = idMusica });
        await _context.SaveChangesAsync();
    }

    public async Task<List<Historico>> Listar(int idUsuario, int limite = 50)
    {
        return await _context.Historico.AsNoTracking()
            .Where(h => h.IdUsuario == idUsuario)
            .OrderByDescending(h => h.DataReproducao).ThenByDescending(h => h.IdHistorico)
            .Take(limite)
            .Include(h => h.Musica).ThenInclude(m => m.Artista)
            .Include(h => h.Musica).ThenInclude(m => m.Generos)
            .AsSplitQuery()
            .ToListAsync();
    }

    public async Task Limpar(int idUsuario)
    {
        await _context.Historico.Where(h => h.IdUsuario == idUsuario).ExecuteDeleteAsync();
    }
}
