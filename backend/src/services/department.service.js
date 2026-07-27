import departmentRepository from "../repositories/department.repository.js";
import { audit } from "./audit.service.js";

class DepartmentService {

  async createDepartment(body, currentUser) {

    const {
      name,
      description,
    } = body;

    if (!name?.trim()) {
      throw new Error("Department name is required");
    }

    const existing =
      await departmentRepository.findByName(
        name.trim()
      );

    if (existing) {
      throw new Error(
        "Department already exists"
      );
    }

    const department =
      await departmentRepository.create({

        name: name.trim(),

        description:
          description?.trim() || null,

      });

    await audit(
      currentUser.id,
      "CREATE_DEPARTMENT",
      "DEPARTMENT",
      department.id,
      {
        departmentName: department.name,
      }
    );

    return department;

  }

  async getAllDepartments() {
  return departmentRepository.findAll();
}

async getDepartmentDetails(id) {

  const department =
    await departmentRepository.getDetails(id);

  if (!department) {
    throw new Error("Department not found");
  }

  return department;

}

async updateDepartment(id, body, currentUser) {

  const department =
    await departmentRepository.findById(id);

  if (!department) {
    throw new Error("Department not found");
  }

  const existing =
    await departmentRepository.findByName(
      body.name.trim()
    );

  if (
    existing &&
    existing.id !== id
  ) {
    throw new Error(
      "Department name already exists"
    );
  }

  const updated =
    await departmentRepository.update(id, {
      name: body.name.trim(),
      description:
        body.description?.trim() || null,
    });

  await audit(
    currentUser.id,
    "UPDATE_DEPARTMENT",
    "DEPARTMENT",
    id,
    {
      oldName: department.name,
      newName: updated.name,
      oldDescription: department.description,
      newDescription: updated.description,
    }
  );

  return updated;
}

async deactivateDepartment(id, currentUser) {

  const department =
    await departmentRepository.findById(id);

  if (!department) {
    throw new Error("Department not found");
  }

  if (!department.active) {
    throw new Error("Department is already inactive");
  }

  await departmentRepository.deactivate(id);

  await audit(
    currentUser.id,
    "DEACTIVATE_DEPARTMENT",
    "DEPARTMENT",
    id,
    {
      departmentName: department.name,
    }
  );

}

}


export default new DepartmentService();