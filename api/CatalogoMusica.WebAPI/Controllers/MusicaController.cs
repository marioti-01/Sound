using CatalogoMusica.WebAPI.DTO;
using CatalogoMusica.WebAPI.Interfaces;
using CatalogoMusica.WebAPI.Models;
using CatalogoMusica.WebAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CatalogoMusica.WebAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class MusicaController : ApiControllerBase
{
    // Capa (até 10 MB) + áudio (até 50 MB) + campos do formulário.
    private const long TamanhoMaximoRequisicao = 62 * 1024 * 1024;

    private readonly IMusicaRepository _musicaRepository;
    private readonly IArtistaRepository _artistaRepository;
    private readonly IGeneroRepository _generoRepository;
    private readonly IHistoricoRepository _historicoRepository;
    private readonly IMidiaService _midiaService;

    public MusicaController(
        IMusicaRepository musicaRepository,
        IArtistaRepository artistaRepository,
        IGeneroRepository generoRepository,
        IHistoricoRepository historicoRepository,
        IMidiaService midiaService)
    {
        _musicaRepository = musicaRepository;
        _artistaRepository = artistaRepository;
        _generoRepository = generoRepository;
        _historicoRepository = historicoRepository;
        _midiaService = midiaService;
    }

    /// <summary>
    /// Lista as músicas com paginação. Público: visitantes também podem pesquisar.
    /// "busca" procura no título ou no artista; "idGenero" e "idArtista" filtram;
    /// "ordenar" aceita "titulo" (padrão), "recentes" ou "lancamento".
    /// </summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Listar(
        [FromQuery] int pagina = 1,
        [FromQuery] int tamanhoPagina = 10,
        [FromQuery] string? busca = null,
        [FromQuery] int? idGenero = null,
        [FromQuery] int? idArtista = null,
        [FromQuery] string? ordenar = null)
    {
        if (pagina < 1 || tamanhoPagina is < 1 or > 100)
            return Erro(400, "A página deve ser positiva e o tamanhoPagina deve estar entre 1 e 100.");

        var (musicas, total) = await _musicaRepository.ListarPaginado(pagina, tamanhoPagina, busca, idGenero, idArtista, ordenar);

        return Ok(new PaginaDTO<MusicaRespostaDTO>(
            musicas.Select(MusicaRespostaDTO.Converter).ToList(), total, pagina, tamanhoPagina));
    }

    /// <summary>Detalhes de uma música. Público.</summary>
    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> BuscarPorId(int id)
    {
        var musica = await _musicaRepository.BuscarPorId(id);
        return musica is null
            ? Erro(404, "Música não encontrada.")
            : Ok(MusicaRespostaDTO.Converter(musica));
    }

    /// <summary>
    /// Toca uma música: exige login. Grava no histórico do usuário e devolve o endereço do áudio.
    /// O endereço do áudio nunca aparece nas listagens públicas, então visitante não consegue tocar.
    /// </summary>
    [HttpPost("{id:int}/reproduzir")]
    public async Task<IActionResult> Reproduzir(int id)
    {
        if (!await _musicaRepository.Existe(id)) return Erro(404, "Música não encontrada.");

        var audio = await _musicaRepository.BuscarAudio(id);
        if (string.IsNullOrWhiteSpace(audio))
            return Erro(404, "Esta música ainda não tem áudio cadastrado.");

        await _historicoRepository.Registrar(IdUsuarioLogado, id);
        return Ok(new ReproducaoDTO(id, audio));
    }

    /// <summary>Cadastra uma música (RF08). Envie como multipart/form-data.</summary>
    [HttpPost]
    [Authorize(Roles = TiposUsuario.Admin)]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(TamanhoMaximoRequisicao)]
    [RequestFormLimits(MultipartBodyLengthLimit = TamanhoMaximoRequisicao)]
    public async Task<IActionResult> Cadastrar([FromForm] MusicaDTO dto)
    {
        var validacao = await ValidarReferencias(dto);
        if (validacao.erro is not null) return validacao.erro;

        var capa = await Enviar(dto.ArquivoImagem, _midiaService.EnviarImagemAsync, "a capa");
        if (capa.erro is not null) return capa.erro;

        var audio = await Enviar(dto.ArquivoAudio, _midiaService.EnviarAudioAsync, "o áudio");
        if (audio.erro is not null)
        {
            await ExcluirSeExistir(capa.url);
            return audio.erro;
        }

        var musica = Converter(dto, capa.url ?? Limpar(dto.ImagemCapa), audio.url ?? Limpar(dto.AudioUrl));
        musica.Generos = validacao.generos;

        try
        {
            await _musicaRepository.Cadastrar(musica);
        }
        catch
        {
            await ExcluirSeExistir(capa.url);
            await ExcluirSeExistir(audio.url);
            throw;
        }

        var criada = await _musicaRepository.BuscarPorId(musica.IdMusica);
        return CreatedAtAction(nameof(BuscarPorId), new { id = musica.IdMusica }, MusicaRespostaDTO.Converter(criada!));
    }

    /// <summary>
    /// Edita uma música (RF09). Envie como multipart/form-data.
    /// Sem novo arquivo/URL, a capa e o áudio atuais são mantidos; RemoverCapa/RemoverAudio=true removem.
    /// </summary>
    [HttpPut("{id:int}")]
    [Authorize(Roles = TiposUsuario.Admin)]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(TamanhoMaximoRequisicao)]
    [RequestFormLimits(MultipartBodyLengthLimit = TamanhoMaximoRequisicao)]
    public async Task<IActionResult> Atualizar(int id, [FromForm] MusicaDTO dto)
    {
        var atual = await _musicaRepository.BuscarPorId(id);
        if (atual is null) return Erro(404, "Música não encontrada.");
        var audioAtual = await _musicaRepository.BuscarAudio(id);

        var validacao = await ValidarReferencias(dto);
        if (validacao.erro is not null) return validacao.erro;

        var capa = await Enviar(dto.ArquivoImagem, _midiaService.EnviarImagemAsync, "a capa");
        if (capa.erro is not null) return capa.erro;

        var audio = await Enviar(dto.ArquivoAudio, _midiaService.EnviarAudioAsync, "o áudio");
        if (audio.erro is not null)
        {
            await ExcluirSeExistir(capa.url);
            return audio.erro;
        }

        var novaCapa = capa.url
            ?? (dto.RemoverCapa == true ? null : Limpar(dto.ImagemCapa) ?? atual.ImagemCapa);
        var novoAudio = audio.url
            ?? (dto.RemoverAudio == true ? null : Limpar(dto.AudioUrl) ?? audioAtual);

        try
        {
            await _musicaRepository.Atualizar(id, Converter(dto, novaCapa, novoAudio), validacao.generos);
        }
        catch
        {
            await ExcluirSeExistir(capa.url);
            await ExcluirSeExistir(audio.url);
            throw;
        }

        if (!string.IsNullOrWhiteSpace(atual.ImagemCapa) && atual.ImagemCapa != novaCapa)
            await _midiaService.ExcluirAsync(atual.ImagemCapa);
        if (!string.IsNullOrWhiteSpace(audioAtual) && audioAtual != novoAudio)
            await _midiaService.ExcluirAsync(audioAtual);

        return NoContent();
    }

    /// <summary>
    /// Exclui uma música do catálogo (RF10). Ela sai automaticamente de playlists, filas,
    /// curtidas, bibliotecas e históricos, e as posições são reorganizadas (RN22).
    /// </summary>
    [HttpDelete("{id:int}")]
    [Authorize(Roles = TiposUsuario.Admin)]
    public async Task<IActionResult> Excluir(int id)
    {
        var musica = await _musicaRepository.BuscarPorId(id);
        if (musica is null) return Erro(404, "Música não encontrada.");
        var audio = await _musicaRepository.BuscarAudio(id);

        await _musicaRepository.Excluir(id);

        await ExcluirSeExistir(musica.ImagemCapa);
        await ExcluirSeExistir(audio);

        return NoContent();
    }

    private async Task<(List<Genero> generos, IActionResult? erro)> ValidarReferencias(MusicaDTO dto)
    {
        if (!await _artistaRepository.Existe(dto.IdArtista!.Value))
            return (new List<Genero>(), Erro(400, "O artista informado não existe."));

        var idsGeneros = dto.IdGeneros.Distinct().ToArray();
        var generos = await _generoRepository.BuscarPorIds(idsGeneros);
        if (generos.Count != idsGeneros.Length)
            return (new List<Genero>(), Erro(400, "Um ou mais gêneros informados não existem."));

        return (generos, null);
    }

    private async Task<(string? url, IActionResult? erro)> Enviar(IFormFile? arquivo, Func<IFormFile, Task<string>> envio, string oQue)
    {
        if (arquivo is null) return (null, null);

        if (!_midiaService.IsConfigured)
            return (null, Erro(503, "Configure as credenciais do Cloudinary para enviar arquivos."));

        try
        {
            return (await envio(arquivo), null);
        }
        catch (ArgumentException erro)
        {
            return (null, Erro(400, erro.Message));
        }
        catch (HttpRequestException)
        {
            return (null, Erro(502, $"Falha ao enviar {oQue} ao Cloudinary."));
        }
    }

    private async Task ExcluirSeExistir(string? url)
    {
        if (!string.IsNullOrWhiteSpace(url)) await _midiaService.ExcluirAsync(url);
    }

    private static string? Limpar(string? texto) =>
        string.IsNullOrWhiteSpace(texto) ? null : texto.Trim();

    private static Musica Converter(MusicaDTO dto, string? imagemCapa, string? arquivoAudio) => new()
    {
        Titulo = dto.Titulo.Trim(),
        IdArtista = dto.IdArtista!.Value,
        Album = Limpar(dto.Album),
        DataLancamento = dto.DataLancamento!.Value,
        Duracao = dto.Duracao!.Value,
        ImagemCapa = imagemCapa,
        ArquivoAudio = arquivoAudio
    };
}
