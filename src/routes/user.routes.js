const express = require('express');
const { getUsers, createUser } = require('../controllers/user.controller');
const { validateCreateUser } = require('../middleware/validation.middleware');

const router = express.Router();

router.get('/', getUsers);
router.post('/', validateCreateUser, createUser);

module.exports = router;
