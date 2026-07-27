import bcrypt from "bcryptjs";
import userRepository from "../repositories/user.repository.js";

class UserService {

  async login(email, password) {

    const user =
      await userRepository.findByEmail(email);

    if (!user) {
      return null;
    }

    const valid =
      await bcrypt.compare(
        password,
        user.passwordHash
      );

    if (!valid) {
      return null;
    }

    return user;

  }

  async getUsers() {
    return userRepository.findAll();
  }

}

export default new UserService();