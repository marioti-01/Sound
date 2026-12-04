using CatalogoMusica.WebAPI.DTO;
using CatalogoMusica.WebAPI.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace CatalogoMusica.WebAPI.Controllers;

/// <summary>
/// Histórico de reprodução do usuário logado. Cada POST /api/Musica/{id}/reproduzir grava uma linha.
/// </summary>
[Route("api/[controller]")]
[ApiController]
public class HistoricoController : ApiControllerBase
{
    private readonly IHistoricoRepository _historicoRepository;

    public HistoricoController(IHistoricoRepository historicoRepository)
    {
        _historicoRepository = historicoRepository;
    }

    /// <summary>Últimas reproduções (até 100), das mais recentes para as mais antigas.</summary>
    [HttpGet]
    public async Task<IActionResult> Listar([FromQuery] int limite = 50)
    {
        if (limite is < 1 or > 100) return Erro(400, "O limite deve estar entre 1 e 100.");

        var itens = await _historicoRepository.Listar(IdUsuarioLogado, limite);
        return Ok(itens.Select(h => new HistoricoItemDTO(h.IdHistorico, h.DataReproducao, MusicaRespostaDTO.Converter(h.Musica))));
    }

    /// <summary>Apaga todo o histórico do usuário.</summary>
    [HttpDelete]
    public async Task<IActionResult> Limpar()
    {
        await _historicoRepository.Limpar(IdUsuarioLogado);
        return NoContent();
    }
}
