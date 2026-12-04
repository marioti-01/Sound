namespace CatalogoMusica.WebAPI.Services;

/// <summary>Upload e remoção das capas (imagens) e dos arquivos de áudio das músicas.</summary>
public interface IMidiaService
{
    bool IsConfigured { get; }

    /// <summary>Envia a capa e devolve a URL pública.</summary>
    Task<string> EnviarImagemAsync(IFormFile arquivo);

    /// <summary>Envia o áudio (MP3, WAV, OGG, M4A, AAC ou FLAC) e devolve a URL pública.</summary>
    Task<string> EnviarAudioAsync(IFormFile arquivo);

    /// <summary>Remove uma imagem ou áudio enviado por esta API. URLs externas são ignoradas.</summary>
    Task<bool> ExcluirAsync(string url);
}
