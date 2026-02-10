using Polly;
using Polly.Extensions.Http;

namespace PicoCRM.Infrastructure.Resilience;

public static class HttpPolicyFactory
{
    public static IAsyncPolicy<HttpResponseMessage> CreatePolicy() => HttpPolicyExtensions
        .HandleTransientHttpError()
        .OrResult(response => (int)response.StatusCode == 429)
        .WaitAndRetryAsync(4, retryAttempt => TimeSpan.FromSeconds(Math.Pow(2, retryAttempt)));
}
