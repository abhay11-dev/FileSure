import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

// Registration validation schema
export const registerSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
  
  password: Joi.string()
    .min(6)
    .required()
    .messages({
      'string.min': 'Password must be at least 6 characters long',
      'any.required': 'Password is required'
    }),
  
  name: Joi.string()
    .min(2)
    .max(50)
    .required()
    .messages({
      'string.min': 'Name must be at least 2 characters long',
      'string.max': 'Name cannot exceed 50 characters',
      'any.required': 'Name is required'
    }),
  
  // CRITICAL: Allow empty string, null, or undefined - all become undefined
 referralCode: Joi.string()
  .allow('', null)
  .optional()

});

// Login validation schema
export const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
  
  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required'
    })
});

// Purchase validation schema
export const purchaseSchema = Joi.object({
  productId: Joi.string()
    .required()
    .messages({
      'any.required': 'Product ID is required'
    }),
  
  creditsUsed: Joi.number()
    .min(0)
    .default(0)
    .optional()
});

// Validation middleware
export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
      convert: true // Convert values to proper types
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      console.log('❌ Validation failed:', errors);

      res.status(400).json({
        error: 'Validation failed',
        details: errors
      });
      return;
    }

    // Clean up empty referralCode
    if (value.referralCode === '') {
      value.referralCode = undefined;
    }

    console.log('✅ Validation passed:', {
      ...value,
      password: '[HIDDEN]'
    });

    // Replace req.body with validated and cleaned value
    req.body = value;
    next();
  };
};