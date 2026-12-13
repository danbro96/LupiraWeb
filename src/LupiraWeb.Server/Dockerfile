FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /src

COPY src/LupiraWeb.Server/ ./LupiraWeb.Server/

WORKDIR /src/LupiraWeb.Server

ARG BUILD_CONFIGURATION=Release
RUN dotnet restore "./LupiraWeb.Server.csproj"
RUN dotnet publish "./LupiraWeb.Server.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS final
WORKDIR /app

RUN apt-get update \
 && apt-get install -y --no-install-recommends curl \
 && rm -rf /var/lib/apt/lists/*

ARG TECTONIC_VERSION=0.17.0
ARG TECTONIC_SHA256=8533d07f9ccbd7a65824b9e0459041bca34af1eb33daba48f59215593753a3b7
RUN curl -fsSL -o /tmp/tectonic.tar.gz "https://github.com/tectonic-typesetting/tectonic/releases/download/tectonic%40${TECTONIC_VERSION}/tectonic-${TECTONIC_VERSION}-x86_64-unknown-linux-musl.tar.gz" \
 && echo "${TECTONIC_SHA256}  /tmp/tectonic.tar.gz" | sha256sum -c - \
 && tar -xzf /tmp/tectonic.tar.gz -C /usr/local/bin tectonic \
 && rm /tmp/tectonic.tar.gz

# Fill Tectonic's cache at build time so résumé requests never download TeX packages.
ENV TECTONIC_CACHE_DIR=/var/cache/tectonic
COPY src/LupiraWeb.Server/Typesetting/Template /tmp/resume-template
RUN cd /tmp/resume-template \
 && tectonic --untrusted --chatter minimal warmup.tex \
 && rm -rf /tmp/resume-template \
 && chown -R app:app "$TECTONIC_CACHE_DIR"

ENV ASPNETCORE_URLS=http://+:80;https://+:443
COPY --from=build /app/publish .

USER app

EXPOSE 80
ENTRYPOINT ["dotnet", "LupiraWeb.Server.dll"]
