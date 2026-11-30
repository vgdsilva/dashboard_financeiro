using DashboardFinanceiro.Web.Api.Core.Utils;
using Microsoft.AspNetCore.Http.Extensions;
using Serilog;
using System.Net;
using System.Text.Json;

namespace DashboardFinanceiro.Web.Api.Core.Extensions;

public static class HttpRequestExtensions
{
    public static async Task HandleErrorAsync(this HttpContext httpContext,
                                              Exception exception,
                                              HttpStatusCode statusCode = HttpStatusCode.InternalServerError)
    {
        var path = UriHelper.GetEncodedUrl(httpContext.Request);
        var method = httpContext.Request.Method;

        var errorMessage = exception.GetBaseException().Message;
        string detail = string.Empty;

        Log.Error(exception, $"Erro ao processar requisição {method} para o endereço: {path}.");

        if (exception.InnerException != null)
            if (exception.InnerException.GetType().FullName == "Npgsql.PostgresException")
            {
                dynamic ex = exception.InnerException;
                detail = JsonSerializer.Serialize(exception.InnerException);
            }


        await HandleErrorAsync(httpContext, errorMessage, detail, exception.StackTrace, statusCode);
    }

    public static async Task HandleErrorAsync(this HttpContext httpContext,
                                              string errorMessage,
                                              HttpStatusCode statusCode = HttpStatusCode.InternalServerError)
    {
        await HandleErrorAsync(httpContext, errorMessage, string.Empty, string.Empty, statusCode);
    }

    private static async Task HandleErrorAsync(this HttpContext httpContext,
                                               string errorMessage,
                                               string detail,
                                               string stackTrace,
                                               HttpStatusCode statusCode = HttpStatusCode.InternalServerError)
    {
        var env = httpContext.RequestServices.GetService<IHostEnvironment>();
        bool isDevelopment = env?.IsDevelopment() ?? false;

        if (!httpContext.Response.Headers.TryGetValue("X-Reference-ID", out var errorId))
        {
            errorId = Guid.NewGuid().ToString(); //.Substring(0, 8).ToUpper();
        }

        object responseBody;

        if (isDevelopment)
        {
            responseBody = new
            {
                code = (int)statusCode,
                message = errorMessage,
                detail = detail,
                stackTrace = stackTrace,
                referenceCode = errorId.ToString(),
                developmentNote = "Este detalhe só aparece em ambiente de Development."
            };
        }
        else
        {
            responseBody = new
            {
                code = (int)statusCode,
                message = "Ocorreu um erro interno na sincronização. Por favor, tente novamente mais tarde.",
                referenceCode = errorId.ToString()
            };
        }

        string responseJson = JsonSerializer.Serialize(responseBody, JsonDefaults.DefaultConfigs());

        httpContext.Response.StatusCode = (int)statusCode;
        httpContext.Response.ContentType = "application/json";

        await httpContext.Response.WriteAsync(responseJson);
    }
}
