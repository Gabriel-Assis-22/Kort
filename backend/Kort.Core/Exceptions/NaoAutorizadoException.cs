namespace Kort.Core.Exceptions;

public class NaoAutorizadoException : KortException
{
    public NaoAutorizadoException(string mensagem) : base(mensagem, 401) { }
}
