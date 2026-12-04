using CatalogoMusica.WebAPI.DTO;
using CatalogoMusica.WebAPI.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CatalogoMusica.WebAPI.Controllers;

/// <summary>
/// Álbuns. Não existe tabela de álbum: o álbum é o campo "Album" das músicas, agrupado por artista.
/// Público: visitantes podem ver.
/// </summary>
[Route("api/[controller]")]
[ApiController]
public class AlbumController : ApiControllerBase
{
    private readonly IMusicaRepository _musicaRepository;

    public AlbumController(IMusicaRepository musicaRepository)
    {
        _musicaRepository = musicaRepository;
    }

    /// <summary>Lista os álbuns, dos mais novos para os mais antigos. "busca" procura no nome do álbum ou do artista.</summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Listar([FromQuery] string? busca = null, [FromQuery] int? idArtista = null, [FromQuery] int limite = 24)
    {
        if (limite is < 1 or > 100) return Erro(400, "O limite deve estar entre 1 e 100.");

        var albuns = await _musicaRepository.ListarAlbuns(busca, idArtista, limite);
        return Ok(albuns.Select(a => new AlbumResumoDTO(
            a.Nome, new ArtistaRespostaDTO(a.IdArtista, a.NomeArtista), a.Capa, a.PrimeiroLancamento.Year, a.QuantidadeMusicas)));
    }

    /// <summary>Detalhes de um álbum com as músicas. Ex.: GET /api/Album/1/A%20Night%20at%20the%20Opera</summary>
    [HttpGet("{idArtista:int}/{nome}")]
    [AllowAnonymous]
    public async Task<IActionResult> BuscarPorNome(int idArtista, string nome)
    {
        var musicas = await _musicaRepository.BuscarAlbum(idArtista, nome);
        if (musicas.Count == 0) return Erro(404, "Álbum não encontrado.");

        var primeira = musicas[0];
        return Ok(new AlbumDetalheDTO(
            primeira.Album!,
            ArtistaRespostaDTO.Converter(primeira.Artista),
            musicas.Select(m => m.ImagemCapa).FirstOrDefault(c => !string.IsNullOrWhiteSpace(c)),
            musicas.Min(m => m.DataLancamento).Year,
            musicas.Count,
            musicas.Sum(m => m.Duracao),
            musicas.Select(MusicaRespostaDTO.Converter).ToList()));
    }
}
