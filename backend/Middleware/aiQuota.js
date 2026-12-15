const User = require('../Models/User');

// A conditional document update handles both midnight rollover and concurrent requests.
module.exports = (field, limit) => {
  if (!Number.isSafeInteger(limit) || limit < 1) throw new Error('Invalid AI quota');
  return (handler) => async (req, res, next) => {
    if (req.auth.plan === 'premium') return handler(req, res, next);
    const day = new Date().toISOString().slice(0, 10);
    const dateKey = field + '.day',
      countKey = field + '.count';
    const filter = {
      _id: req.auth.id,
      plan: 'free',
      $or: [{ [dateKey]: { $ne: day } }, { [countKey]: { $lt: limit } }],
    };
    const count = { $cond: [{ $eq: ['$' + dateKey, day] }, { $add: ['$' + countKey, 1] }, 1] };
    const ticket = await User.findOneAndUpdate(filter, [{ $set: { [field]: { day, count } } }], { new: true })
      .select(field)
      .lean();
    if (!ticket)
      return res
        .status(429)
        .json({
          message: 'Daily AI limit reached. Premium is unlimited.',
          upgradeRequired: true,
          remaining: 0,
        });
    req.remaining = limit - ticket[field].count;
    let failure;
    try {
      await handler(req, res, (error) => {
        failure = error;
      });
    } catch (error) {
      failure = error;
    }
    if (failure || res.statusCode >= 400) {
      await User.updateOne(
        { _id: ticket._id, [dateKey]: day, [countKey]: { $gt: 0 } },
        { $inc: { [countKey]: -1 } },
      );
    }
    if (failure) next(failure);
  };
};
