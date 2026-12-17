namespace Kort.Core.Exceptions;

public class RegraNegocioException : KortException
{
    public RegraNegocioException(string mensagem) : base(mensagem, 400) { }
}
