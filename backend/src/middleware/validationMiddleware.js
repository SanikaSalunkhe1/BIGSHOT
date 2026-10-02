import { AppError } from '../errors/AppError.js';

export function validateBody(zodSchema) {
  return (req, res, next) => {
    const result = zodSchema.safeParse(req.body);
    if (!result.success) {
      const fieldErrors = {};
      for (const issue of result.error.issues) {
        const path = issue.path.join('.');
        fieldErrors[path] = issue.message;
      }
      return next(AppError.invalidInput('Validation failed', fieldErrors));
    }
    req.body = result.data;
    next();
  };
}

export function validateQuery(zodSchema) {
  return (req, res, next) => {
    const result = zodSchema.safeParse(req.query);
    if (!result.success) {
      const fieldErrors = {};
      for (const issue of result.error.issues) {
        const path = issue.path.join('.');
        fieldErrors[path] = issue.message;
      }
      return next(AppError.invalidInput('Query parameter validation failed', fieldErrors));
    }
    req.query = result.data;
    next();
  };
}

export function validateParams(zodSchema) {
  return (req, res, next) => {
    const result = zodSchema.safeParse(req.params);
    if (!result.success) {
      const fieldErrors = {};
      for (const issue of result.error.issues) {
        const path = issue.path.join('.');
        fieldErrors[path] = issue.message;
      }
      return next(AppError.invalidInput('URL parameter validation failed', fieldErrors));
    }
    req.params = result.data;
    next();
  };
}
