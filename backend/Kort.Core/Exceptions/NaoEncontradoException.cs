namespace Kort.Core.Exceptions;

public class NaoEncontradoException : KortException
{
    public NaoEncontradoException(string mensagem) : base(mensagem, 404) { }
}
