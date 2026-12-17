FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY Kort.sln ./
COPY Kort.Core/Kort.Core.csproj Kort.Core/
COPY Kort.Api/Kort.Api.csproj Kort.Api/
RUN dotnet restore Kort.Api/Kort.Api.csproj

COPY Kort.Core/ Kort.Core/
COPY Kort.Api/ Kort.Api/
RUN dotnet publish Kort.Api/Kort.Api.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

ENV ASPNETCORE_ENVIRONMENT=Production
ENV PORT=10000
EXPOSE 10000

COPY --from=build /app/publish .
USER app

ENTRYPOINT ["dotnet", "Kort.Api.dll"]
