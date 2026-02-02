const express = require('express');
const router = express.Router();
const memberController = require('../controllers/memberController');

router.post('/', memberController.createMember);
router.get('/', memberController.listMembers);
router.delete('/:id', memberController.deleteMember);
router.put('/:id', memberController.updateMember);
router.post('/send-email', memberController.sendEmailToAll);

module.exports = router;
