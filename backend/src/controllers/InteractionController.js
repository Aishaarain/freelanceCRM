import InteractionLog from '../models/InteractionLog.js';
import Client from '../models/Client.js';
import { tagSentiment } from '../services/groqService.js';

// GET /api/interactions?clientId=xxx
export const getInteractions = async (req, res, next) => {
  try {
    const filter = { userId: req.user.id }; // ✅ only this user's logs
    if (req.query.clientId) filter.clientId = req.query.clientId;
    if (req.query.type)     filter.type     = req.query.type;
    if (req.query.sentiment) filter.sentiment = req.query.sentiment;

    const logs = await InteractionLog.find(filter)
      .populate('clientId', 'name email company')
      .sort({ loggedAt: -1 });

    res.json(logs);
  } catch (err) { next(err); }
};

// GET /api/interactions/:id
export const getInteraction = async (req, res, next) => {
  try {
    const log = await InteractionLog.findOne({
      _id:    req.params.id,
      userId: req.user.id, // ✅ only own log
    }).populate('clientId', 'name email company');

    if (!log) return res.status(404).json({ message: 'Interaction not found' });
    res.json(log);
  } catch (err) { next(err); }
};

// POST /api/interactions
export const createInteraction = async (req, res, next) => {
  try {
    // ✅ Verify client belongs to this user
    const client = await Client.findOne({
      _id:       req.body.clientId,
      userId:    req.user.id,
      isDeleted: false,
    });
    if (!client) return res.status(404).json({ message: 'Client not found' });

    const { userId, ...safeBody } = req.body; // ✅ strip userId from body

    const { sentiment, reason } = await tagSentiment(safeBody.content);

    const log = await InteractionLog.create({
      ...safeBody,
      sentiment,
      sentimentReason: reason,
      userId: req.user.id, // ✅ force logged-in user
    });

    res.status(201).json(log);
  } catch (err) { next(err); }
};

// PUT /api/interactions/:id
export const updateInteraction = async (req, res, next) => {
  try {
    const { userId, ...safeBody } = req.body; // ✅ strip userId from body

    // ✅ Re-run sentiment if content changed
    if (safeBody.content) {
      const { sentiment, reason } = await tagSentiment(safeBody.content);
      safeBody.sentiment       = sentiment;
      safeBody.sentimentReason = reason;
    }

    const log = await InteractionLog.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id }, // ✅ only own log
      safeBody,
      { new: true, runValidators: true }
    ).populate('clientId', 'name email company');

    if (!log) return res.status(404).json({ message: 'Interaction not found' });
    res.json(log);
  } catch (err) { next(err); }
};

// DELETE /api/interactions/:id
export const deleteInteraction = async (req, res, next) => {
  try {
    const log = await InteractionLog.findOneAndDelete({
      _id:    req.params.id,
      userId: req.user.id, // ✅ only own log
    });

    if (!log) return res.status(404).json({ message: 'Interaction not found' });
    res.json({ message: 'Interaction deleted' });
  } catch (err) { next(err); }
};