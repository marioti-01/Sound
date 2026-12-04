namespace CatalogoMusica.WebAPI.Models;

public class BibliotecaMusica
{
    public int IdUsuario { get; set; }

    public int IdMusica { get; set; }

    public DateTime DataAdicao { get; set; }

    public virtual Usuario Usuario { get; set; } = null!;

    public virtual Musica Musica { get; set; } = null!;
}
