const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '../../data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class LocalStore {
  constructor(collectionName) {
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);
    this.data = this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const content = fs.readFileSync(this.filePath, 'utf8');
        return JSON.parse(content);
      }
    } catch (e) {
      console.error(`Error loading local store ${this.filePath}:`, e.message);
    }
    return [];
  }

  save() {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (e) {
      console.error(`Error saving local store ${this.filePath}:`, e.message);
    }
  }

  generateId() {
    return crypto.randomBytes(12).toString('hex');
  }

  async find(query = {}, sortOptions = null) {
    let results = this.data.filter(item => this.matchesQuery(item, query));
    if (sortOptions) {
      const keys = Object.keys(sortOptions);
      if (keys.length > 0) {
        const key = keys[0];
        const dir = sortOptions[key];
        results.sort((a, b) => {
          if (a[key] < b[key]) return dir === -1 ? 1 : -1;
          if (a[key] > b[key]) return dir === -1 ? -1 : 1;
          return 0;
        });
      }
    }
    return results.map(item => this.formatItem(item));
  }

  async findOne(query = {}) {
    const item = this.data.find(i => this.matchesQuery(i, query));
    return item ? this.formatItem(item) : null;
  }

  async findById(id) {
    const item = this.data.find(i => String(i._id) === String(id) || String(i.id) === String(id));
    return item ? this.formatItem(item) : null;
  }

  async create(docData) {
    const _id = docData._id || this.generateId();
    const now = new Date().toISOString();
    const newDoc = {
      ...docData,
      _id,
      createdAt: docData.createdAt || now,
      updatedAt: docData.updatedAt || now
    };
    this.data.push(newDoc);
    this.save();
    return this.formatItem(newDoc);
  }

  async findByIdAndUpdate(id, updateData, options = { new: true }) {
    const index = this.data.findIndex(i => String(i._id) === String(id) || String(i.id) === String(id));
    if (index === -1) return null;

    const current = this.data[index];
    const update = updateData.$set ? updateData.$set : updateData;
    
    const updatedDoc = {
      ...current,
      ...update,
      updatedAt: new Date().toISOString()
    };

    this.data[index] = updatedDoc;
    this.save();
    return this.formatItem(updatedDoc);
  }

  async findByIdAndDelete(id) {
    const index = this.data.findIndex(i => String(i._id) === String(id) || String(i.id) === String(id));
    if (index === -1) return null;
    const [deleted] = this.data.splice(index, 1);
    this.save();
    return this.formatItem(deleted);
  }

  async deleteMany(query = {}) {
    const initialCount = this.data.length;
    this.data = this.data.filter(i => !this.matchesQuery(i, query));
    this.save();
    return { deletedCount: initialCount - this.data.length };
  }

  matchesQuery(item, query) {
    for (const key of Object.keys(query)) {
      if (key === '_id') {
        if (String(item._id) !== String(query._id)) return false;
      } else if (key === '$or') {
        const orMatches = query.$or.some(q => this.matchesQuery(item, q));
        if (!orMatches) return false;
      } else if (typeof query[key] === 'object' && query[key] !== null) {
        if (query[key].$regex) {
          const regex = new RegExp(query[key].$regex, query[key].$options || 'i');
          if (!regex.test(item[key] || '')) return false;
        } else if (query[key].$in) {
          if (!query[key].$in.includes(item[key])) return false;
        }
      } else if (String(item[key]) !== String(query[key])) {
        return false;
      }
    }
    return true;
  }

  formatItem(item) {
    if (!item) return null;
    return {
      ...item,
      id: String(item._id),
      _id: String(item._id),
      toObject: function() { return { ...item, id: String(item._id) }; },
      toJSON: function() { return { ...item, id: String(item._id) }; }
    };
  }
}

const stores = {};

const getLocalStore = (collectionName) => {
  if (!stores[collectionName]) {
    stores[collectionName] = new LocalStore(collectionName);
  }
  return stores[collectionName];
};

module.exports = { getLocalStore };
