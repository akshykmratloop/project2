import mongoose from 'mongoose';

const { Schema } = mongoose;

const conversationSchema = new Schema({
  title: { type: String, default: "New Chat" },
  createdAt: { type: Date, default: Date.now }
});

const messageSchema = new Schema({
  conversationId: { type: Schema.Types.ObjectId, ref: 'ChatConversation', required: true },
  role: { type: String, required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const ChatConversation = mongoose.models.ChatConversation || mongoose.model('ChatConversation', conversationSchema);
const ChatMessage = mongoose.models.ChatMessage || mongoose.model('ChatMessage', messageSchema);

export const chatStorage = {
  async getConversation(id) {
    const conversation = await ChatConversation.findById(id);
    if (!conversation) return undefined;
    const obj = conversation.toObject();
    return { ...obj, id: obj._id.toString(), _id: undefined };
  },

  async getAllConversations() {
    const conversations = await ChatConversation.find().sort({ createdAt: -1 });
    return conversations.map(c => {
      const obj = c.toObject();
      return { ...obj, id: obj._id.toString(), _id: undefined };
    });
  },

  async createConversation(title) {
    const conversation = await ChatConversation.create({ title });
    const obj = conversation.toObject();
    return { ...obj, id: obj._id.toString(), _id: undefined };
  },

  async deleteConversation(id) {
    await ChatMessage.deleteMany({ conversationId: id });
    await ChatConversation.findByIdAndDelete(id);
  },

  async getMessagesByConversation(conversationId) {
    const messages = await ChatMessage.find({ conversationId }).sort({ createdAt: 1 });
    return messages.map(m => {
      const obj = m.toObject();
      return { ...obj, id: obj._id.toString(), _id: undefined };
    });
  },

  async createMessage(conversationId, role, content) {
    const message = await ChatMessage.create({ conversationId, role, content });
    const obj = message.toObject();
    return { ...obj, id: obj._id.toString(), _id: undefined };
  },
};
