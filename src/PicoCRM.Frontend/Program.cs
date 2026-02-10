using System.Globalization;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.WebAssembly.Hosting;
using PicoCRM.Frontend;
using PicoCRM.Frontend.Clients;

var builder = WebAssemblyHostBuilder.CreateDefault(args);
builder.RootComponents.Add<App>("#app");
builder.RootComponents.Add<HeadOutlet>("head::after");

CultureInfo.DefaultThreadCurrentCulture = CultureInfo.GetCultureInfo("fa-IR");
CultureInfo.DefaultThreadCurrentUICulture = CultureInfo.GetCultureInfo("fa-IR");

builder.Services.AddScoped(_ => new HttpClient { BaseAddress = new Uri(builder.Configuration["ApiBaseUrl"] ?? "https://localhost:7071/") });
builder.Services.AddScoped<CrmApiClient>();
builder.Services.AddScoped<DashboardPageViewModel>();
builder.Services.AddScoped<DealsPageViewModel>();
builder.Services.AddScoped<ContactsPageViewModel>();

await builder.Build().RunAsync();
