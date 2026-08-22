const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'dayflow-secret-key-12345';

module.exports = {
  PORT,
  JWT_SECRET
};
