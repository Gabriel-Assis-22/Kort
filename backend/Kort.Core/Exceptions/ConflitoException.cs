namespace Kort.Core.Exceptions;

public class ConflitoException : KortException
{
    public ConflitoException(string mensagem) : base(mensagem, 409) { }
}
