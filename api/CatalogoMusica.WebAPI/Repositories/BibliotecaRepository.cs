using CatalogoMusica.WebAPI.Context;
using CatalogoMusica.WebAPI.Interfaces;
using CatalogoMusica.WebAPI.Models;
using CatalogoMusica.WebAPI.Utils;
using Microsoft.EntityFrameworkCore;

namespace CatalogoMusica.WebAPI.Repositories;

public class BibliotecaRepository : IBibliotecaRepository
{
    private readonly CatalogoMusicaContext _context;

    public BibliotecaRepository(CatalogoMusicaContext context)
    {
        _context = context;
    }

    public async Task<List<BibliotecaMusica>> Listar(int idUsuario)
    {
        return await _context.BibliotecaMusica.AsNoTracking()
            .Where(c => c.IdUsuario == idUsuario)
            .Include(c => c.Musica).ThenInclude(m => m.Artista)
            .Include(c => c.Musica).ThenInclude(m => m.Generos)
            .OrderByDescending(c => c.DataAdicao)
            .AsSplitQuery()
            .ToListAsync();
    }

    public async Task<List<int>> ListarIds(int idUsuario)
    {
        return await _context.BibliotecaMusica
            .Where(c => c.IdUsuario == idUsuario)
            .Select(c => c.IdMusica)
            .ToListAsync();
    }

    public async Task Adicionar(int idUsuario, int idMusica)
    {
        if (await _context.BibliotecaMusica.AnyAsync(c => c.IdUsuario == idUsuario && c.IdMusica == idMusica))
            return;

        await _context.BibliotecaMusica.AddAsync(new BibliotecaMusica { IdUsuario = idUsuario, IdMusica = idMusica });

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException erro) when (SqlErros.ViolouUnicidade(erro))
        {
            // Dois cliques ao mesmo tempo: a música já foi adicionada pela outra requisição.
        }
    }

    public async Task<bool> Remover(int idUsuario, int idMusica)
    {
        var removidas = await _context.BibliotecaMusica
            .Where(c => c.IdUsuario == idUsuario && c.IdMusica == idMusica)
            .ExecuteDeleteAsync();
        return removidas > 0;
    }
}
