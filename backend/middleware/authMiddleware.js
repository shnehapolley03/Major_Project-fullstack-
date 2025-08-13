const auth = (req, res, next) => {
  // Placeholder auth middleware
  console.log('Auth middleware triggered');
  next();
};

module.exports = auth;
