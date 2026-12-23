FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /source
COPY src/backend/ReconcileLab.Api/ReconcileLab.Api.csproj src/backend/ReconcileLab.Api/
RUN dotnet restore src/backend/ReconcileLab.Api/ReconcileLab.Api.csproj
COPY src/backend/ReconcileLab.Api/ src/backend/ReconcileLab.Api/
RUN dotnet publish src/backend/ReconcileLab.Api/ReconcileLab.Api.csproj --configuration Release --no-restore --output /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
COPY --from=build /app/publish .
USER $APP_UID
ENTRYPOINT ["dotnet", "ReconcileLab.Api.dll"]
