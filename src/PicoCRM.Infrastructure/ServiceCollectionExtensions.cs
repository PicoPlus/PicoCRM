using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using PicoCRM.Application.Contracts;
using PicoCRM.Infrastructure.HubSpot;
using PicoCRM.Infrastructure.Options;
using PicoCRM.Infrastructure.Resilience;
using PicoCRM.Infrastructure.Security;
using PicoCRM.Infrastructure.Tokens;

namespace PicoCRM.Infrastructure;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddPicoCrmInfrastructure(this IServiceCollection services)
    {
        services.AddDataProtection();
        services.AddSingleton<ITokenVault, InMemoryProtectedTokenVault>();
        services.AddScoped<IOAuthService, HubSpotOAuthService>();
        services.AddScoped<IHubSpotGateway, HubSpotGateway>();

        services.AddHttpClient("HubSpotOAuth", (provider, client) =>
        {
            var options = provider.GetRequiredService<IOptions<HubSpotOptions>>().Value;
            client.BaseAddress = new Uri(options.ApiBaseUrl);
        }).AddPolicyHandler(HttpPolicyFactory.CreatePolicy());

        services.AddHttpClient("HubSpotApi", (provider, client) =>
        {
            var options = provider.GetRequiredService<IOptions<HubSpotOptions>>().Value;
            client.BaseAddress = new Uri(options.ApiBaseUrl);
        }).AddPolicyHandler(HttpPolicyFactory.CreatePolicy());

        return services;
    }
}
