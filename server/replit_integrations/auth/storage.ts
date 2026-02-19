import { User } from "@shared/schema.js";

class AuthStorage {
  async getUser(id) {
    const user = await User.findOne({ id });
    if (!user) return undefined;
    const obj = user.toObject();
    return {
      ...obj,
      id: obj.id,
      _id: undefined,
      passwordHash: undefined,
      resetToken: undefined,
      resetTokenExpiry: undefined,
    };
  }

  async upsertUser(userData) {
    const user = await User.findOneAndUpdate(
      { id: userData.id },
      { 
        ...userData,
        updatedAt: new Date()
      },
      { 
        upsert: true, 
        new: true, 
        setDefaultsOnInsert: true 
      }
    );
    const obj = user.toObject();
    return {
      ...obj,
      id: obj.id,
      _id: undefined,
      passwordHash: undefined,
      resetToken: undefined,
      resetTokenExpiry: undefined,
    };
  }
}

export const authStorage = new AuthStorage();
