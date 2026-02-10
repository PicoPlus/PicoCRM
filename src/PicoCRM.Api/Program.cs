using System.Globalization;
using PicoCRM.Api.Endpoints;
using PicoCRM.Api.Middleware;
using PicoCRM.Application.Services;
using PicoCRM.Infrastructure;
using PicoCRM.Infrastructure.Options;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("frontend", policy => policy.WithOrigins(builder.Configuration["FrontendOrigin"] ?? "http://localhost:5173")
        .AllowAnyMethod()
        .AllowAnyHeader()
        .AllowCredentials());
});
builder.Services.AddAntiforgery();
builder.Services.AddScoped<CrmService>();
builder.Services.Configure<HubSpotOptions>(builder.Configuration.GetSection(HubSpotOptions.SectionName));
builder.Services.AddPicoCrmInfrastructure();

var app = builder.Build();
app.UseMiddleware<ApiExceptionMiddleware>();
app.UseCors("frontend");

CultureInfo.DefaultThreadCurrentCulture = CultureInfo.GetCultureInfo("fa-IR");
CultureInfo.DefaultThreadCurrentUICulture = CultureInfo.GetCultureInfo("fa-IR");

app.MapOAuthEndpoints();
app.MapCrmEndpoints();

app.Run();
