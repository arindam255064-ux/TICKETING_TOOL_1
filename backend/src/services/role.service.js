import roleRepository from "../repositories/role.repository.js";
import { audit } from "./audit.service.js";

class RoleService {

  async createRole(body, currentUser) {

    const {
      name,
      description,
    } = body;

    if (!name?.trim()) {
      throw new Error("Role name is required");
    }

    const existing =
      await roleRepository.findByName(
        name.trim()
      );

    if (existing) {
      throw new Error("Role already exists");
    }

    const role =
      await roleRepository.create({
        name: name.trim().toUpperCase(),
        description: description?.trim() || null,
      });

    await audit(
      currentUser.id,
      "CREATE_ROLE",
      "ROLE",
      role.id,
      {
        roleName: role.name,
      }
    );

    return role;
  }

  async getAllRoles() {
  return roleRepository.findAll();
}

async getRoleDetails(id) {

  const role =
    await roleRepository.getDetails(id);

  if (!role) {
    throw new Error("Role not found");
  }

  return role;

}

async updateRole(id, body, currentUser) {

  const role =
    await roleRepository.findById(id);

  if (!role) {
    throw new Error("Role not found");
  }

  const existing =
    await roleRepository.findByName(
      body.name.trim()
    );

  if (
    existing &&
    existing.id !== id
  ) {
    throw new Error(
      "Role already exists"
    );
  }

  const updated =
    await roleRepository.update(id, {

      name:
        body.name.trim().toUpperCase(),

      description:
        body.description?.trim() || null,

    });

  await audit(
    currentUser.id,
    "UPDATE_ROLE",
    "ROLE",
    id,
    {
      oldName: role.name,
      newName: updated.name,
    }
  );

  return updated;

}


async deactivateRole(id,currentUser){

  const role =
    await roleRepository.findById(id);

  if(!role){
    throw new Error("Role not found");
  }

  if(!role.active){
    throw new Error(
      "Role already inactive"
    );
  }

  const users =
  await roleRepository.countUsers(id);

  if(users>0){
    throw new Error(
      "Cannot deactivate role assigned to users"
    );
  }

  await roleRepository.deactivate(id);

  await audit(
    currentUser.id,
    "DEACTIVATE_ROLE",
    "ROLE",
    id,
    {
      roleName:role.name
    }
  );

}

}

export default new RoleService();