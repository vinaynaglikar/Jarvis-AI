const { getDBMode } = require('../config/db');
const { getLocalStore } = require('../utils/localDb');

const UserModel = require('./User');
const ConversationModel = require('./Conversation');
const MessageModel = require('./Message');
const MemoryModel = require('./Memory');
const TaskModel = require('./Task');
const NoteModel = require('./Note');
const ReminderModel = require('./Reminder');

class Repository {
  constructor(mongooseModel, collectionName) {
    this.model = mongooseModel;
    this.collectionName = collectionName;
  }

  get isMongo() {
    return getDBMode() === 'mongodb';
  }

  get store() {
    return getLocalStore(this.collectionName);
  }

  async find(query = {}, sort = null) {
    if (this.isMongo) {
      let q = this.model.find(query);
      if (sort) q = q.sort(sort);
      return await q.exec();
    }
    return await this.store.find(query, sort);
  }

  async findOne(query = {}) {
    if (this.isMongo) {
      return await this.model.findOne(query).exec();
    }
    return await this.store.findOne(query);
  }

  async findById(id) {
    if (this.isMongo) {
      return await this.model.findById(id).exec();
    }
    return await this.store.findById(id);
  }

  async create(data) {
    if (this.isMongo) {
      const doc = new this.model(data);
      return await doc.save();
    }
    return await this.store.create(data);
  }

  async findByIdAndUpdate(id, data, options = { new: true }) {
    if (this.isMongo) {
      return await this.model.findByIdAndUpdate(id, data, options).exec();
    }
    return await this.store.findByIdAndUpdate(id, data, options);
  }

  async findByIdAndDelete(id) {
    if (this.isMongo) {
      return await this.model.findByIdAndDelete(id).exec();
    }
    return await this.store.findByIdAndDelete(id);
  }

  async deleteMany(query = {}) {
    if (this.isMongo) {
      return await this.model.deleteMany(query).exec();
    }
    return await this.store.deleteMany(query);
  }
}

module.exports = {
  Users: new Repository(UserModel, 'users'),
  Conversations: new Repository(ConversationModel, 'conversations'),
  Messages: new Repository(MessageModel, 'messages'),
  Memories: new Repository(MemoryModel, 'memories'),
  Tasks: new Repository(TaskModel, 'tasks'),
  Notes: new Repository(NoteModel, 'notes'),
  Reminders: new Repository(ReminderModel, 'reminders')
};
