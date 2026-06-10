import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'shopsphere_secret_jwt_token_987654321', {
    expiresIn: '30d',
  });
};

export default generateToken;
