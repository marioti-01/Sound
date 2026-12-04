namespace CatalogoMusica.WebAPI.Models;

/// <summary>Cada vez que o usuário toca uma música, uma linha é gravada aqui.</summary>
public class Historico
{
    public int IdHistorico { get; set; }

    public int IdUsuario { get; set; }

    public int IdMusica { get; set; }

    public DateTime DataReproducao { get; set; }

    public virtual Usuario Usuario { get; set; } = null!;

    public virtual Musica Musica { get; set; } = null!;
}
