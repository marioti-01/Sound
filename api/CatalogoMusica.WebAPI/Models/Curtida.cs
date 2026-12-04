namespace CatalogoMusica.WebAPI.Models;

public class Curtida
{
    public int IdUsuario { get; set; }

    public int IdMusica { get; set; }

    public DateTime DataCurtida { get; set; }

    public virtual Usuario Usuario { get; set; } = null!;

    public virtual Musica Musica { get; set; } = null!;
}
