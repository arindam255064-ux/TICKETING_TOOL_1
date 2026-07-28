import roleService from "../services/role.service.js";

export const createRole = async (req, res) => {

  try {

    const role =
      await roleService.createRole(
        req.body,
        req.user
      );

    return res.status(201).json({
      message: "Role created successfully",
      role,
    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({
      message: error.message,
    });

  }

};

export const getRoles = async (req, res) => {

  try {

    const roles =
      await roleService.getAllRoles();

    return res.json(roles);

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Unable to load roles",
    });

  }

};

export const getRoleDetails = async (req, res) => {

  try {

    const role =
      await roleService.getRoleDetails(
        req.params.id
      );

    return res.json(role);

  } catch (error) {

    console.error(error);

    return res.status(404).json({
      message: error.message,
    });

  }

};

export const updateRole = async (req,res)=>{

  try{

    const role =
      await roleService.updateRole(
        req.params.id,
        req.body,
        req.user
      );

    return res.json({
      message:"Role updated successfully",
      role
    });

  }catch(error){

    console.error(error);

    return res.status(400).json({
      message:error.message
    });

  }
  

};


export const deactivateRole=async(req,res)=>{

  try{

    await roleService.deactivateRole(
      req.params.id,
      req.user
    );

    return res.json({
      message:"Role deactivated successfully"
    });

  }catch(error){

    console.error(error);

    return res.status(400).json({
      message:error.message
    });

  }

};