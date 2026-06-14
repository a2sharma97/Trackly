import { Router } from "express";
import { addSkill, deleteSkill, getSkills } from "../controllers/skill.controller";
import { verifyJWT } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { addSkillSchema } from "../validators/skill.validator";

const router = Router()

router.post('/add', verifyJWT, validate(addSkillSchema), addSkill)
router.get('/', verifyJWT, getSkills)
router.delete('/:skillId', verifyJWT, deleteSkill)

export default router