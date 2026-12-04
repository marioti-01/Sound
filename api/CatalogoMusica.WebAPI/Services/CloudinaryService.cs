using System.Text.RegularExpressions;
using CatalogoMusica.WebAPI.Utils;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.Extensions.Options;

namespace CatalogoMusica.WebAPI.Services;

public class CloudinaryService : IMidiaService
{
    private const string PastaCapas = "catalogo-musica/capas";
    private const string PastaAudios = "catalogo-musica/audios";
    private const long TamanhoMaximoImagem = 10 * 1024 * 1024;
    public const long TamanhoMaximoAudio = 50 * 1024 * 1024;

    private static readonly string[] ExtensoesImagem = { ".jpg", ".jpeg", ".png", ".webp", ".gif" };
    private static readonly string[] ExtensoesAudio = { ".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac" };

    private readonly CloudinarySettings _settings;
    private readonly ILogger<CloudinaryService> _logger;

    public CloudinaryService(IOptions<CloudinarySettings> options, ILogger<CloudinaryService> logger)
    {
        _settings = options.Value;
        _logger = logger;
    }

    private Cloudinary Cliente => new(new Account(_settings.CloudName, _settings.ApiKey, _settings.ApiSecret));

    public bool IsConfigured =>
        !string.IsNullOrWhiteSpace(_settings.CloudName)
        && !string.IsNullOrWhiteSpace(_settings.ApiKey)
        && !string.IsNullOrWhiteSpace(_settings.ApiSecret);

    public async Task<string> EnviarImagemAsync(IFormFile arquivo)
    {
        Validar(arquivo, TamanhoMaximoImagem, ExtensoesImagem, "A imagem deve ter até 10 MB.", "Use imagens JPG, PNG, WEBP ou GIF.");

        using var dados = arquivo.OpenReadStream();
        var resultado = await Enviar(() => Cliente.UploadAsync(new ImageUploadParams
        {
            File = new FileDescription(arquivo.FileName, dados),
            Folder = PastaCapas,
            PublicId = Guid.NewGuid().ToString("N"),
            Overwrite = false
        }));

        return resultado;
    }

    public async Task<string> EnviarAudioAsync(IFormFile arquivo)
    {
        Validar(arquivo, TamanhoMaximoAudio, ExtensoesAudio, "O áudio deve ter até 50 MB.", "Use áudio MP3, WAV, OGG, M4A, AAC ou FLAC.");

        // No Cloudinary, arquivos de áudio ficam no tipo de recurso "video".
        using var dados = arquivo.OpenReadStream();
        var resultado = await Enviar(() => Cliente.UploadAsync(new VideoUploadParams
        {
            File = new FileDescription(arquivo.FileName, dados),
            Folder = PastaAudios,
            PublicId = Guid.NewGuid().ToString("N"),
            Overwrite = false
        }));

        return resultado;
    }

    public async Task<bool> ExcluirAsync(string url)
    {
        if (!IsConfigured
            || !Uri.TryCreate(url, UriKind.Absolute, out var uri)
            || uri.Scheme != Uri.UriSchemeHttps
            || !string.Equals(uri.Host, "res.cloudinary.com", StringComparison.OrdinalIgnoreCase))
            return false;

        var match = Regex.Match(uri.AbsolutePath,
            $@"^/(?i:{Regex.Escape(_settings.CloudName)})/(image|video)/upload/(?:v[0-9]+/)?((?:{Regex.Escape(PastaCapas)}|{Regex.Escape(PastaAudios)})/[0-9a-fA-F]{{32}})\.[^/]+$");
        if (!match.Success) return false;

        var tipo = match.Groups[1].Value == "video" ? ResourceType.Video : ResourceType.Image;
        var publicId = match.Groups[2].Value;

        try
        {
            var resultado = await Cliente.DestroyAsync(new DeletionParams(publicId) { ResourceType = tipo, Invalidate = true });
            return resultado.Result == "ok";
        }
        catch (Exception erro)
        {
            _logger.LogWarning(erro, "Não foi possível remover o arquivo {PublicId}.", publicId);
            return false;
        }
    }

    private void Validar(IFormFile arquivo, long tamanhoMaximo, string[] extensoes, string erroTamanho, string erroTipo)
    {
        if (!IsConfigured)
            throw new InvalidOperationException("Configure as credenciais do Cloudinary.");
        if (arquivo is null || arquivo.Length <= 0 || arquivo.Length > tamanhoMaximo)
            throw new ArgumentException(erroTamanho, nameof(arquivo));
        if (!extensoes.Contains(Path.GetExtension(arquivo.FileName).ToLowerInvariant()))
            throw new ArgumentException(erroTipo, nameof(arquivo));
    }

    private static async Task<string> Enviar<T>(Func<Task<T>> envio) where T : UploadResult
    {
        T resultado;
        try
        {
            resultado = await envio();
        }
        catch (Exception erro)
        {
            throw new HttpRequestException("Falha ao comunicar com o Cloudinary.", erro);
        }

        return resultado.Error is null && resultado.SecureUrl is not null
            ? resultado.SecureUrl.ToString()
            : throw new HttpRequestException("O Cloudinary não conseguiu salvar o arquivo.");
    }
}
