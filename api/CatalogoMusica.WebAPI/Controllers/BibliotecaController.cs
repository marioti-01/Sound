using CatalogoMusica.WebAPI.DTO;
using CatalogoMusica.WebAPI.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace CatalogoMusica.WebAPI.Controllers;

/// <summary>Biblioteca do usuário logado: músicas salvas para ouvir depois. Exige login.</summary>
[Route("api/[controller]")]
[ApiController]
public class BibliotecaController : ApiControllerBase
{
    private readonly IBibliotecaRepository _repositorio;
    private readonly IMusicaRepository _musicaRepository;

    public BibliotecaController(IBibliotecaRepository repositorio, IMusicaRepository musicaRepository)
    {
        _repositorio = repositorio;
        _musicaRepository = musicaRepository;
    }

    /// <summary>Músicas da coleção, das mais recentes para as mais antigas.</summary>
    [HttpGet]
    public async Task<IActionResult> Listar()
    {
        var itens = await _repositorio.Listar(IdUsuarioLogado);
        return Ok(itens.Select(i => new ItemColecaoDTO(i.DataAdicao, MusicaRespostaDTO.Converter(i.Musica))));
    }

    /// <summary>Só os IDs das músicas (o front usa para marcar os botões).</summary>
    [HttpGet("ids")]
    public async Task<IActionResult> ListarIds()
    {
        return Ok(await _repositorio.ListarIds(IdUsuarioLogado));
    }

    /// <summary>Adiciona a música. Repetir o pedido não dá erro.</summary>
    [HttpPost("{idMusica:int}")]
    public async Task<IActionResult> Adicionar(int idMusica)
    {
        if (!await _musicaRepository.Existe(idMusica)) return Erro(404, "Música não encontrada.");

        await _repositorio.Adicionar(IdUsuarioLogado, idMusica);
        return NoContent();
    }

    /// <summary>Remove a música.</summary>
    [HttpDelete("{idMusica:int}")]
    public async Task<IActionResult> Remover(int idMusica)
    {
        await _repositorio.Remover(IdUsuarioLogado, idMusica);
        return NoContent();
    }
}
