namespace Kort.Core.Exceptions;

public abstract class KortException : Exception
{
    public int StatusCode { get; }

    protected KortException(string mensagem, int statusCode) : base(mensagem)
    {
        StatusCode = statusCode;
    }
}
