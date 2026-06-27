import Project from '../models/Project.js';
import Client from '../models/Client.js';

// GET /api/projects?page=1&limit=20&status=active&clientId=xxx
export const getProjects = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, clientId, search } = req.query;

    const filter = { userId: req.user.id };

    if (status)   filter.status   = status;
    if (clientId) filter.clientId = clientId;
    if (search)   filter.$or = [
      { title:       { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];

    const result = await Project.paginate(filter, {
      page:     Number(page),
      limit:    Number(limit),
      sort:     { createdAt: -1 },
      populate: { path: 'clientId', select: 'name email company' },
    });

    res.json(result);
  } catch (err) { next(err); }
};

// GET /api/projects/:id
export const getProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      _id:    req.params.id,
      userId: req.user.id,
    }).populate('clientId', 'name email company');

    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (err) { next(err); }
};

// POST /api/projects
export const createProject = async (req, res, next) => {
  try {
    const client = await Client.findOne({
      _id:       req.body.clientId,
      userId:    req.user.id,
      isDeleted: false,
    });
    if (!client) return res.status(404).json({ message: 'Client not found' });

    const { userId, ...safeBody } = req.body;
    const project = await Project.create({
      ...safeBody,
      userId: req.user.id,
    });

    res.status(201).json(project);
  } catch (err) { next(err); }
};

// PUT /api/projects/:id
export const updateProject = async (req, res, next) => {
  try {
    if (req.body.clientId) {
      const client = await Client.findOne({
        _id:       req.body.clientId,
        userId:    req.user.id,
        isDeleted: false,
      });
      if (!client) return res.status(404).json({ message: 'Client not found' });
    }

    const { userId, ...safeBody } = req.body;
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      safeBody,
      { new: true, runValidators: true }
    ).populate('clientId', 'name email company');

    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (err) { next(err); }
};

// DELETE /api/projects/:id
export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findOneAndDelete({
      _id:    req.params.id,
      userId: req.user.id,
    });

    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json({ message: 'Project deleted' });
  } catch (err) { next(err); }
};