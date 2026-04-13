// Input validation utilities for AutomataLab

export const validateInput = (input, options = {}) => {
  const {
    maxLength = 1000,
    minLength = 0,
    allowedChars = null,
    required = true,
    type = 'string'
  } = options

  // Type validation
  if (typeof input !== type) {
    return { valid: false, error: `Expected ${type}, got ${typeof input}` }
  }

  // Required validation
  if (required && !input) {
    return { valid: false, error: 'This field is required' }
  }

  // Length validation
  if (input.length < minLength) {
    return { valid: false, error: `Minimum length is ${minLength}` }
  }
  if (input.length > maxLength) {
    return { valid: false, error: `Maximum length is ${maxLength}` }
  }

  // Character validation
  if (allowedChars && !allowedChars.test(input)) {
    return { valid: false, error: 'Contains invalid characters' }
  }

  return { valid: true }
}

export const validateTuringInput = (input) => {
  return validateInput(input, {
    maxLength: 100,
    allowedChars: /^[a-zA-Z0-9_\s]+$/
  })
}

export const validateTestString = (input) => {
  return validateInput(input, {
    maxLength: 50,
    allowedChars: /^[a-zA-Z0-9_\s]+$/
  })
}

export const validateSpeed = (speed) => {
  const numSpeed = parseInt(speed)
  if (isNaN(numSpeed) || numSpeed < 100 || numSpeed > 900) {
    return { valid: false, error: 'Speed must be between 100 and 900' }
  }
  return { valid: true, value: numSpeed }
}

export const validateRegex = (input) => {
  return validateInput(input, {
    maxLength: 100,
    allowedChars: /^[a-zA-Z0-9()*+?|._-]+$/,
    required: true
  })
}

// Safe parseInt with validation
export const safeParseInt = (value, min = 0, max = Number.MAX_SAFE_INTEGER) => {
  const parsed = parseInt(value)
  if (isNaN(parsed)) {
    return { valid: false, error: 'Invalid number' }
  }
  if (parsed < min || parsed > max) {
    return { valid: false, error: `Number must be between ${min} and ${max}` }
  }
  return { valid: true, value: parsed }
}
