# Local containers and Kubernetes

This guide runs ReconcileLab locally in containers. It does not create AWS resources or require cloud credentials.

## Prerequisites

- Docker Desktop or Docker Engine with the Compose plugin.
- For Kubernetes practice: kubectl and kind installed locally.

## Build and run with Docker Compose

From the repository root:

    docker compose config
    docker compose up --build

Open the frontend at http://localhost:5173 and the API health endpoint at http://localhost:5080/health. The frontend Nginx container proxies /api/ requests to the API service on the Compose network.

Stop the containers with:

    docker compose down

## Build images for a local Kubernetes cluster

Create a kind cluster:

    kind create cluster --name reconcilelab

Build the images using the same tags referenced by the Kubernetes Deployments:

    docker build -f src/backend/ReconcileLab.Api/Dockerfile -t reconcilelab-api:local .
    docker build -f src/frontend/Dockerfile -t reconcilelab-frontend:local .
    kind load docker-image reconcilelab-api:local reconcilelab-frontend:local --name reconcilelab

Apply the manifests and wait for both Deployments:

    kubectl apply -k deploy/kubernetes/base
    kubectl rollout status deployment/reconcilelab-api
    kubectl rollout status deployment/reconcilelab-frontend
    kubectl get pods,services

Forward the frontend Service to the host:

    kubectl port-forward service/frontend 5173:8080

Open http://localhost:5173. The frontend's /api/ proxy resolves the api Service inside the cluster.

Remove the local cluster when finished:

    kind delete cluster --name reconcilelab

## What the Kubernetes resources mean

- A Deployment declares the desired number of Pods and manages replacement and rollout.
- A Pod is the smallest deployable unit; here each Pod runs one application container.
- A Service gives a stable in-cluster network name and routes traffic to matching Pods.
- Readiness probes decide when a Pod may receive Service traffic. Liveness probes ask Kubernetes to restart a container that remains unhealthy.
- Resource requests help the scheduler place Pods; limits cap CPU and memory consumption.
- Kustomize groups related YAML resources so they can be applied together with kubectl apply -k.

The local manifests use one replica per component and local image tags. They are a learning baseline, not a production AWS configuration. Before cloud deployment, add image versioning, ingress and TLS, runtime hardening, secret and configuration management, autoscaling, network policies, and a reviewed IAM model.

## AWS boundary and cost

No AWS account, credentials, ECR repository, or EKS cluster is required for this local workflow. Do not apply cloud infrastructure or create billable resources as part of this guide. EKS has a cluster-hour fee in addition to worker compute, storage, networking, and related services; check current AWS pricing before any cloud experiment.
