const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
    session_id: { type: String, required: true, index: true },
    event_type: { type: String, required: true, enum: ['page_view', 'click'] },
    page_url: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    x: { type: Number },
    y: { type: Number },
    target_tag: { type: String },
    target_id: { type: String },
    screen_width: { type: Number },
    screen_height: { type: Number }
});

module.exports = mongoose.model('Event', EventSchema);
