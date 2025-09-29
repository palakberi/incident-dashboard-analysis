import Incident from '../models/Incident.js';
import Service from '../models/Service.js';
import socket from '../utils/socket.js';

// @desc    Get all incidents
// @route   GET /api/incidents
// @access  Private
export const getIncidents = async (req, res) => {
  try {
    const {
      status,
      priority,
      serviceId,
      assignedTo,
      publicVisible,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (serviceId) filter.serviceId = serviceId;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (publicVisible !== undefined) filter.publicVisible = publicVisible === 'true';

    // Calculate pagination
    const skip = (page - 1) * limit;
    const sortObj = {};
    sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const incidents = await Incident.find(filter)
      .populate('serviceId', 'name status')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Incident.countDocuments(filter);

    res.json({
      incidents,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalIncidents: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching incidents:', error);
    res.status(500).json({ 
      message: 'Failed to fetch incidents', 
      error: error.message 
    });
  }
};

// @desc    Get single incident
// @route   GET /api/incidents/:id
// @access  Private
export const getIncident = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('serviceId', 'name status description')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    res.json(incident);
  } catch (error) {
    console.error('Error fetching incident:', error);
    res.status(500).json({ 
      message: 'Failed to fetch incident', 
      error: error.message 
    });
  }
};

// @desc    Create new incident
// @route   POST /api/incidents
// @access  Private
export const createIncident = async (req, res) => {
  try {
    const {
      title,
      description,
      status = 'open',
      priority = 'medium',
      serviceId,
      assignedTo,
      impact = 'minor',
      tags = [],
      publicVisible = true
    } = req.body;

    // Validate required fields
    if (!title || !description || !serviceId) {
      return res.status(400).json({ 
        message: 'Title, description, and serviceId are required' 
      });
    }

    // Get service details
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    // Create incident
    const incident = new Incident({
      title,
      description,
      status,
      priority,
      serviceId,
      serviceName: service.name,
      assignedTo,
      createdBy: req.user.id, // Assuming auth middleware sets req.user
      impact,
      tags,
      publicVisible,
      startedAt: new Date()
    });

    const savedIncident = await incident.save();

    // Populate fields for response
    const populatedIncident = await Incident.findById(savedIncident._id)
      .populate('serviceId', 'name status')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    // Emit socket event for real-time updates
    socket.emitIncidentCreated(populatedIncident);

    res.status(201).json({
      message: 'Incident created successfully',
      incident: populatedIncident
    });
  } catch (error) {
    console.error('Error creating incident:', error);
    res.status(500).json({ 
      message: 'Failed to create incident', 
      error: error.message 
    });
  }
};

// @desc    Update incident
// @route   PUT /api/incidents/:id
// @access  Private
export const updateIncident = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    // Find existing incident
    const existingIncident = await Incident.findById(id);
    if (!existingIncident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    // If status is being changed to resolved, set resolvedAt
    if (updateData.status === 'resolved' && existingIncident.status !== 'resolved') {
      updateData.resolvedAt = new Date();
    }

    // If serviceId is being updated, get the new service name
    if (updateData.serviceId && updateData.serviceId !== existingIncident.serviceId.toString()) {
      const service = await Service.findById(updateData.serviceId);
      if (!service) {
        return res.status(404).json({ message: 'Service not found' });
      }
      updateData.serviceName = service.name;
    }

    // Update incident
    const updatedIncident = await Incident.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('serviceId', 'name status')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    // Emit socket event for real-time updates
    socket.emitIncidentUpdated(updatedIncident);

    res.json({
      message: 'Incident updated successfully',
      incident: updatedIncident
    });
  } catch (error) {
    console.error('Error updating incident:', error);
    res.status(500).json({ 
      message: 'Failed to update incident', 
      error: error.message 
    });
  }
};

// @desc    Delete incident
// @route   DELETE /api/incidents/:id
// @access  Private
export const deleteIncident = async (req, res) => {
  try {
    const { id } = req.params;

    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    await Incident.findByIdAndDelete(id);

    // Emit socket event for real-time updates
    socket.emitIncidentDeleted(id);

    res.json({
      message: 'Incident deleted successfully',
      deletedId: id
    });
  } catch (error) {
    console.error('Error deleting incident:', error);
    res.status(500).json({ 
      message: 'Failed to delete incident', 
      error: error.message 
    });
  }
};

// @desc    Get incidents statistics for analytics
// @route   GET /api/incidents/analytics
// @access  Private
export const getIncidentsAnalytics = async (req, res) => {
  try {
    const { serviceId, timeRange = 30 } = req.query; // timeRange in days
    
    const dateFilter = new Date();
    dateFilter.setDate(dateFilter.getDate() - parseInt(timeRange));

    const matchFilter = {
      createdAt: { $gte: dateFilter }
    };

    if (serviceId) {
      matchFilter.serviceId = serviceId;
    }

    // Aggregate statistics
    const analytics = await Incident.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: '$serviceId',
          serviceName: { $first: '$serviceName' },
          totalIncidents: { $sum: 1 },
          openIncidents: {
            $sum: { $cond: [{ $ne: ['$status', 'resolved'] }, 1, 0] }
          },
          resolvedIncidents: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
          },
          averageMTTR: {
            $avg: { $cond: [{ $ne: ['$mttr', null] }, '$mttr', 0] }
          },
          criticalIncidents: {
            $sum: { $cond: [{ $eq: ['$priority', 'critical'] }, 1, 0] }
          },
          highIncidents: {
            $sum: { $cond: [{ $eq: ['$priority', 'high'] }, 1, 0] }
          }
        }
      },
      {
        $project: {
          serviceId: '$_id',
          serviceName: 1,
          totalIncidents: 1,
          openIncidents: 1,
          resolvedIncidents: 1,
          averageMTTR: { $round: ['$averageMTTR', 2] },
          criticalIncidents: 1,
          highIncidents: 1,
          incidentsPerWeek: { 
            $round: [{ $multiply: ['$totalIncidents', 7 / parseInt(timeRange)] }, 2] 
          }
        }
      }
    ]);

    res.json({
      analytics,
      timeRange: parseInt(timeRange),
      generatedAt: new Date()
    });
  } catch (error) {
    console.error('Error fetching incident analytics:', error);
    res.status(500).json({ 
      message: 'Failed to fetch analytics', 
      error: error.message 
    });
  }
};