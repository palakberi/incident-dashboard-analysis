import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Verify JWT token and attach user to request
export const authenticate = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '') || 
                     req.cookies?.token;

        if (!token) {
            return res.status(401).json({ 
                error: 'Access denied. No token provided.' 
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Find user and exclude password
        const user = await User.findById(decoded.id).select('-password');
        
        if (!user) {
            return res.status(401).json({ 
                error: 'Token is valid but user not found.' 
            });
        }

        if (!user.isActive) {
            return res.status(401).json({ 
                error: 'Account is deactivated.' 
            });
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ error: 'Invalid token.' });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token expired.' });
        }
        
        console.error('Auth middleware error:', error);
        res.status(500).json({ error: 'Server error during authentication.' });
    }
};

// Role-based authorization middleware
export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ 
                error: 'Authentication required.' 
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                error: `Access denied. Required roles: ${roles.join(', ')}` 
            });
        }

        next();
    };
};

// Admin only middleware
export const adminOnly = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ 
            error: 'Authentication required.' 
        });
    }

    if (req.user.role !== 'admin') {
        return res.status(403).json({ 
            error: 'Access denied. Admin privileges required.' 
        });
    }

    next();
};

// Manager or Admin middleware
export const managerOrAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ 
            error: 'Authentication required.' 
        });
    }

    if (!['admin', 'manager'].includes(req.user.role)) {
        return res.status(403).json({ 
            error: 'Access denied. Manager or Admin privileges required.' 
        });
    }

    next();
};

// Department access middleware (user can only access their department's incidents)
export const departmentAccess = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ 
            error: 'Authentication required.' 
        });
    }

    // Admin and Manager can access all departments
    if (['admin', 'manager'].includes(req.user.role)) {
        return next();
    }

    // Regular users can only access their department
    req.departmentFilter = { department: req.user.department };
    next();
};

// Optional authentication (for public routes that benefit from user context)
export const optionalAuth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '') || 
                     req.cookies?.token;

        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id).select('-password');
            
            if (user && user.isActive) {
                req.user = user;
            }
        }
    } catch (error) {
        // Silently fail for optional auth
        console.log('Optional auth failed:', error.message);
    }
    
    next();
};

// Alias for authenticate function (for backward compatibility)
export const protect = authenticate;