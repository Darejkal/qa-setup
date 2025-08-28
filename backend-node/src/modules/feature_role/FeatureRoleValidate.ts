import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { ERROR_CODES, ERROR_STATUS } from '../../constants/ErrorCodeConstant';

const validateFeature = [
  body('name')
    .isString().withMessage('Name must be a string')
    .isLength({ max: 255 }).withMessage('Name cannot exceed 255 characters'),
];

const validateSubFeature = [
  body('name')
    .isString().withMessage('Name must be a string')
    .isLength({ max: 255 }).withMessage('Name cannot exceed 255 characters'),
  body('featureId')
    .notEmpty().withMessage('featureId is required')
    .isInt().withMessage('featureId must be an integer')
];

const validateRequest = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const firstError = errors.array()[0];
    return res.status(ERROR_STATUS.BAD_REQUEST).json({
      error: ERROR_CODES.INVALID_REQUEST,
      message: firstError.msg,
    });
  }
  next();
};

export { validateFeature, validateSubFeature, validateRequest };