output "frontend_url" {
  description = "Open this address to use the ReconcileLab browser application."
  value       = "http://127.0.0.1:${var.frontend_host_port}"
}

output "api_health_url" {
  description = "Local health endpoint for the ReconcileLab API."
  value       = "http://127.0.0.1:${var.api_host_port}/health"
}
