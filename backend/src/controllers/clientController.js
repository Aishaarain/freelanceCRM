import Client from '../models/Client.js';

export const getClients = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const filter = { 
      isDeleted: false,
      userId: req.user.id  // ✅ only this user's clients
    };
    if (status) filter.status = status;
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } },
    ];
    const result = await Client.paginate(filter, { page: Number(page), limit: Number(limit), sort: { createdAt: -1 } });
    res.json(result);
  } catch (err) { next(err); }
};

export const getClient = async (req, res, next) => {
  try {
    const client = await Client.findOne({ 
      _id: req.params.id, 
      userId: req.user.id,  // ✅ prevent accessing other user's client by ID
      isDeleted: false 
    });
    if (!client) return res.status(404).json({ message: 'Client not found' });
    res.json(client);
  } catch (err) { next(err); }
};

export const createClient = async (req, res, next) => {
  try {
    const client = await Client.create({
      ...req.body,
      userId: req.user.id  // ✅ attach logged-in user's id (never trust req.body for this)
    });
    res.status(201).json(client);
  } catch (err) { next(err); }
};

export const updateClient = async (req, res, next) => {
  try {
    const { userId, ...safeBody } = req.body; // ✅ strip userId if someone sends it in body
    const client = await Client.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },  // ✅ only update own client
      safeBody,
      { new: true, runValidators: true }
    );
    if (!client) return res.status(404).json({ message: 'Client not found' });
    res.json(client);
  } catch (err) { next(err); }
};

export const deleteClient = async (req, res, next) => {
  try {
    const client = await Client.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },  // ✅ only delete own client
      { isDeleted: true }
    );
    if (!client) return res.status(404).json({ message: 'Client not found' });
    res.json({ message: 'Client deleted' });
  } catch (err) { next(err); }
};