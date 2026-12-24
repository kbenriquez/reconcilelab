variable "api_host_port" {
  description = "Host loopback port for the ReconcileLab API."
  type        = number
  default     = 5080

  validation {
    condition     = var.api_host_port >= 1 && var.api_host_port <= 65535
    error_message = "api_host_port must be a valid TCP port between 1 and 65535."
  }
}

variable "frontend_host_port" {
  description = "Host loopback port for the ReconcileLab frontend."
  type        = number
  default     = 5173

  validation {
    condition     = var.frontend_host_port >= 1 && var.frontend_host_port <= 65535
    error_message = "frontend_host_port must be a valid TCP port between 1 and 65535."
  }
}
