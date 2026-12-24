# Infrastructure as Code without cloud charges

ReconcileLab includes an optional Terraform configuration that builds and runs the two application containers using the local Docker Engine. It demonstrates declarative infrastructure management without provisioning AWS, Oracle Cloud, or any other cloud resources.

## What this Terraform module manages

The module lives in `infra/terraform/local-docker/` and uses the open-source Docker provider.

- A dedicated local Docker bridge network.
- The API image, built from the repository's existing API Dockerfile.
- The frontend image, built from the repository's existing frontend Dockerfile.
- An API container, reachable on the host at `127.0.0.1:5080` by default.
- A frontend container, reachable at `127.0.0.1:5173` by default.
- Network aliases so Nginx can reach the API at `api:8080`.

The frontend and API use the same Dockerfiles as the Docker Compose workflow. Terraform does not introduce a second application build definition.

## Prerequisites

- Docker Desktop or Docker Engine must be installed and running.
- Terraform CLI 1.9.8 or a compatible later version.
- Network access for the first `terraform init`, which downloads the Docker provider.

No cloud account, cloud credentials, API key, or paid service is required. Terraform validation in GitHub Actions only formats, initializes, and validates the configuration. It does not connect to a Docker daemon, create containers, or run `terraform apply`.

## Run the local Terraform stack

From the repository root:

```bash
cd infra/terraform/local-docker
terraform init
terraform fmt -check
terraform validate
terraform plan
terraform apply
```

Review the plan before applying. Applying this module builds two local images and creates a Docker network and two containers on your computer. It binds the published ports to `127.0.0.1`, not to every network interface.

The output values show the frontend URL and API health URL. Defaults are:

- Frontend: http://127.0.0.1:5173
- API health: http://127.0.0.1:5080/health

To remove the Terraform-managed containers, network, and images:

```bash
terraform destroy
```

Terraform state is local and can contain infrastructure details. Do not commit `terraform.tfstate`, plan files, or the `.terraform/` working directory. The module's `.gitignore` excludes these generated files.

## Avoid running two launchers at once

Docker Compose and Terraform are two alternative ways to run the same application. Both use host ports 5173 and 5080 by default, so stop one stack before starting the other.

For Docker Compose:

```bash
docker compose up --build
docker compose down
```

For Terraform, use the apply and destroy commands above.

## How this relates to cloud infrastructure

The local Docker provider is not an Oracle Cloud provider and does not prove that ReconcileLab has been deployed to OCI. It is a safe way to learn Terraform's core workflow—providers, resources, variables, outputs, plans, state, and destroy—before managing real cloud infrastructure.

The following OCI services are useful future learning equivalents, but none are configured or created by this module:

| Cloud concept | Oracle Cloud Infrastructure service |
| --- | --- |
| Virtual machines | Compute |
| Private virtual network | Virtual Cloud Network (VCN), subnets, and network security groups |
| Object storage | Object Storage |
| Persistent block storage | Block Volume |
| Identity and permissions | Identity and Access Management (IAM) |
| Managed Kubernetes | Oracle Kubernetes Engine (OKE) |
| Managed traffic entry point | Load Balancer |

A future OCI exercise should begin with a reviewed Always Free eligibility and quota check, a clear teardown plan, and explicit approval before any cloud resource is created. Always Free availability and reclaim policies are provider-controlled; this repository makes no promise that cloud resources will be permanently available or cost-free.

## What the Terraform workflow checks

The `Terraform validation` GitHub Actions workflow:

1. Checks formatting with `terraform fmt -check`.
2. Initializes the provider without a remote state backend.
3. Validates the configuration.

It deliberately does not run `terraform plan` or `terraform apply`. A successful validation proves that Terraform can parse and validate the configuration against the downloaded provider schema; it does not prove the containers have been started successfully on a developer's machine.
