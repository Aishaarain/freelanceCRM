import Invoice from '../models/Invoice.js';
import Client from '../models/Client.js';
import { generateInvoicePDF } from '../services/pdfService.js';

// GET /api/invoices
export const getInvoices = async (req, res, next) => {
  try {
    const filter = { userId: req.user.id }; // ✅ only this user's invoices
    if (req.query.clientId) filter.clientId = req.query.clientId;
    if (req.query.status)   filter.status   = req.query.status;

    const invoices = await Invoice.find(filter)
      .populate('clientId', 'name email')
      .populate('projectId', 'title')
      .sort({ createdAt: -1 });

    res.json(invoices);
  } catch (err) { next(err); }
};

// POST /api/invoices
export const createInvoice = async (req, res, next) => {
  try {
    // ✅ Verify client belongs to this user
    const client = await Client.findOne({
      _id:       req.body.clientId,
      userId:    req.user.id,
      isDeleted: false,
    });
    if (!client) return res.status(404).json({ message: 'Client not found' });

    // ✅ If projectId provided, verify it belongs to this user
    if (req.body.projectId) {
      const Project = (await import('../models/Project.js')).default;
      const project = await Project.findOne({ _id: req.body.projectId, userId: req.user.id });
      if (!project) return res.status(404).json({ message: 'Project not found' });
    }

    const { lineItems, tax = 0, userId, ...rest } = req.body; // ✅ strip userId from body
    const items    = lineItems.map(i => ({ ...i, total: i.quantity * i.rate }));
    const subtotal = items.reduce((s, i) => s + i.total, 0);

    const invoice = await Invoice.create({
      ...rest,
      lineItems: items,
      subtotal,
      tax,
      total:  subtotal + tax,
      userId: req.user.id, // ✅ force logged-in user
    });

    res.status(201).json(invoice);
  } catch (err) { next(err); }
};

// GET /api/invoices/:id/pdf
export const getInvoicePDF = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({
      _id:    req.params.id,
      userId: req.user.id, // ✅ only own invoice
    });
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

    const client = await Client.findById(invoice.clientId);
    const buf = await generateInvoicePDF(invoice, client);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);
    res.send(buf);
  } catch (err) { next(err); }
};

// PUT /api/invoices/:id/status
export const updateInvoiceStatus = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id }, // ✅ only own invoice
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    res.json(invoice);
  } catch (err) { next(err); }
};

export const deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOneAndDelete({
      _id:    req.params.id,
      userId: req.user.id, // ✅ only own invoice
    });
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    res.json({ message: 'Invoice deleted' });
  } catch (err) { next(err); }
};