export const allowRoles = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    const err = new Error("Forbidden: insufficient permissions");
    err.status = 403;
    return next(err); 
  }
  next();
};
