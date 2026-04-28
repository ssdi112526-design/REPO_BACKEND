const { z } = require("zod");
const Plan = require("./plan.model");
const { ok } = require("../../utils/response");

module.exports.seedDefaultPlans = async (req, res, next) => {
  try {
    const defaults = [
      { name: "1 Month", durationMonths: 1, price: 0 },
      { name: "3 Months", durationMonths: 3, price: 0 },
      { name: "6 Months", durationMonths: 6, price: 0 },
      { name: "1 Year", durationMonths: 12, price: 0 },
    ];

    for (const p of defaults) {
      const exists = await Plan.findOne({ durationMonths: p.durationMonths });
      if (!exists) await Plan.create(p);
    }

    const plans = await Plan.find().sort({ durationMonths: 1 });

    return ok(res, { plans }, "Plans seeded");
  } catch (e) {
    next(e);
  }
};

module.exports.listPlans = async (req, res, next) => {
  try {
    const plans = await Plan.find().sort({ durationMonths: 1 });
    return ok(res, { plans }, "Plans");
  } catch (e) {
    next(e);
  }
};

const updateSchema = z.object({
  price: z.number().min(0).optional(),
  isActive: z.boolean().optional(),
  name: z.string().min(2).optional(),
});

module.exports.updatePlan = async (req, res, next) => {
  try {
    const body = updateSchema.parse(req.body);

    const plan = await Plan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found",
      });
    }

    Object.assign(plan, body);
    await plan.save();

    return ok(res, { plan }, "Plan updated");
  } catch (e) {
    next(e);
  }
};