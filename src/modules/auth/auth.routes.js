const router = require("express").Router();
const controller = require("./auth.controller");

router.post("/login", controller.login); // optional generic login
router.post("/ssdi-login", controller.ssdiLogin);
router.post("/repo-agent-login", controller.repoAgentLogin);
router.post("/bootstrap-ssdi-admin", controller.bootstrapSSDIAdmin);

module.exports = router;