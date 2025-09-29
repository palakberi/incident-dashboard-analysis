
let io;

function setupSocket(serverIo) {
  io = serverIo;
  io.on('connection', (socket) => {
    console.log('New client connected: ', socket.id);

    socket.on('disconnect', () => {
      console.log('Client disconnected: ', socket.id);
    });
  });
}

function emitIncidentCreated(incident) {
  if (io) io.emit('incidentCreated', incident);
}

function emitIncidentUpdated(incident) {
  if (io) io.emit('incidentUpdated', incident);
}

function emitIncidentDeleted(incidentId) {
  if (io) io.emit('incidentDeleted', incidentId);
}

function emitCommentAdded(comment) {
  if (io) io.emit('commentAdded', comment);
}

export default {
  setupSocket,
  emitIncidentCreated,
  emitIncidentUpdated,
  emitIncidentDeleted,
  emitCommentAdded
};