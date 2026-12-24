locals {
  repository_root = abspath("${path.module}/../../..")
}

resource "docker_network" "reconcilelab" {
  name   = "reconcilelab-terraform"
  driver = "bridge"
}

resource "docker_image" "api" {
  name = "reconcilelab-api:terraform"

  build {
    context    = local.repository_root
    dockerfile = "src/backend/ReconcileLab.Api/Dockerfile"
  }
}

resource "docker_image" "frontend" {
  name = "reconcilelab-frontend:terraform"

  build {
    context    = local.repository_root
    dockerfile = "src/frontend/Dockerfile"
  }
}

resource "docker_container" "api" {
  name    = "reconcilelab-api-terraform"
  image   = docker_image.api.image_id
  restart = "unless-stopped"

  env = [
    "ASPNETCORE_HTTP_PORTS=8080"
  ]

  ports {
    ip       = "127.0.0.1"
    internal = 8080
    external = var.api_host_port
  }

  networks_advanced {
    name    = docker_network.reconcilelab.name
    aliases = ["api"]
  }
}

resource "docker_container" "frontend" {
  name    = "reconcilelab-frontend-terraform"
  image   = docker_image.frontend.image_id
  restart = "unless-stopped"

  ports {
    ip       = "127.0.0.1"
    internal = 8080
    external = var.frontend_host_port
  }

  networks_advanced {
    name    = docker_network.reconcilelab.name
    aliases = ["frontend"]
  }

  depends_on = [
    docker_container.api
  ]
}
