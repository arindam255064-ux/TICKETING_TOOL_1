import bcrypt from "bcryptjs";
import userRepository from "../repositories/user.repository.js";
import teamRepository from "../repositories/team.repository.js";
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


  async getUsersWithoutTeam() {
    return userRepository.getUsersWithoutTeam();
  }


  async assignUserToTeam(
  userId,
  teamId
) {

  const user =
    await userRepository.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  if (user.teamId) {
    throw new Error(
      "User is already assigned to a team"
    );
  }


  const team =
    await teamRepository.findById(teamId);

  if (!team) {
    throw new Error("Team not found");
  }

  if (!team.active) {
    throw new Error(
      "Cannot assign user to an inactive team"
    );
  }


  return userRepository.assignTeam(
    userId,
    teamId
  );

}


  async removeUserFromTeam(
  userId
) {

  const user =
    await userRepository.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  if (!user.teamId) {
    throw new Error(
      "User is not assigned to a team"
    );
  }

  return userRepository.removeFromTeam(
    userId
  );

}

}

export default new UserService();