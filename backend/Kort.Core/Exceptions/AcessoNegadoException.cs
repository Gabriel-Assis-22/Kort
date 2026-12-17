namespace Kort.Core.Exceptions;

public class AcessoNegadoException : KortException
{
    public AcessoNegadoException(string mensagem) : base(mensagem, 403) { }
}
