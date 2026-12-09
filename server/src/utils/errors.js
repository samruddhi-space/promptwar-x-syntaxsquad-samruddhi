export class AppError extends Error {
  constructor(message, statusCode = 500, code = "INTERNAL_ERROR", details = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(message, details = null) {
    super(message, 400, "VALIDATION_ERROR", details);
  }
}

export class ApiConfigurationError extends AppError {
  constructor(message) {
    super(message, 503, "API_CONFIGURATION_ERROR");
  }
}

export class GeminiApiError extends AppError {
  constructor(message, statusCode = 502, details = null) {
    super(message, statusCode, "GEMINI_API_ERROR", details);
  }
}

export class AgentOutputError extends AppError {
  constructor(message, details = null) {
    super(message, 502, "AGENT_OUTPUT_ERROR", details);
  }
}
