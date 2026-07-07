const UserModel = require('../models/user.model');

const users = [];

const getUsers = async () => {
  return users;
};

const createUser = async (data) => {
  const user = new UserModel({
    id: Date.now().toString(),
    ...data
  });

  users.push(user);
  return user;
};

module.exports = {
  getUsers,
  createUser
};
