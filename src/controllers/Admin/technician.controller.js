import Technician from "../../models/technician.model.js";
import Tool from "../../models/tools.model.js";
import { asyncHandler } from "../../utils/AsyncHandler.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/ApiError.js";
import Employee from "../../models/technician.model.js";
import Tools from "../../models/tools.model.js";
import tripModel from "../../models/trip.model.js";
import expenseModel from "../../models/expense.model.js";
import advanceAccountModel from "../../models/advanceAccount.model.js";
import { uploadToS3 } from "../../utils/s3Upload.js";
import mongoose from "mongoose";
import Attendance from "../../models/attendanceSchema.model.js"
import bcrypt from "bcrypt";
import Leave from "../../models/leave.model.js";
import Salary from "../../models/salary.model.js"
import { rebuildTrackExpenseForTechnicianDate } from "../../utils/rebuildTrackExpense.js";


// const add = asyncHandler(async (req, res) => {
//     try {
//         const { name, phone, email, address, technicianType, status, tools } = req.body;

//         if (
//             technicianType === "engineer" &&
//             (!tools || !Array.isArray(tools) || tools.length === 0)
//         ) {
//             throw new ApiError(400, "Engineer must be assigned at least one tool.");
//         }

//         const validTools = await Tool.find({ _id: { $in: tools || [] } });
//         if (tools && validTools.length !== tools.length) {
//             throw new ApiError(400, "One or more tool IDs are invalid.");
//         }

//         const technician = await Technician.create({
//             name,
//             phone,
//             email,
//             address,
//             technicianType,
//             status,
//             tools: technicianType === "engineer" ? tools : [],
//         });

//         return res.status(201).json(
//             new ApiResponse(201, technician, "Technician created successfully")
//         );
//     } catch (error) {
//         throw new ApiError(500, error.message || "Failed to create technician");
//     }
// });

// const add = asyncHandler(async (req, res) => {
//     try {
//         console.log("technicain req,body",req.body);

//         const { name, phone, email, address, technicianType, status, tools } = req.body;

//         // Check tool details only for engineers
//         if (technicianType === "engineer") {
//             if (!tools || !Array.isArray(tools) || tools.length === 0) {
//                 throw new ApiError(400, "Engineer must be assigned at least one tool.");
//             }

//             // Validate each tool object
//             for (const tool of tools) {
//                 if (!tool.toolName || typeof tool.toolName !== 'string' || !tool.toolName.trim()) {
//                     throw new ApiError(400, "Each tool must include a valid toolName.");
//                 }
//                 // serialNumber is optional — no validation required
//             }
//         }

//         const technician = await Technician.create({
//             name,
//             phone,
//             email,
//             address,
//             technicianType,
//             status,
//             tools: technicianType === "engineer" ? tools : [],
//         });

//         return res
//             .status(201)
//             .json(new ApiResponse(201, technician, "Technician created successfully"));
//     } catch (error) {
//         throw new ApiError(500, error.message || "Failed to create technician");
//     }
// });



// const add = asyncHandler(async (req, res) => {
//     try {
//         console.log("Employee req.body:", req.body);
//         const {
//             name,
//             phone,
//             email,
//             technicianType,
//             status,
//             tools,
//             designation,
//             department,
//             dateOfJoining,
//             workingDays
//         } = req.body;
//         console.log("🚀 ~ technicianType:", technicianType)

//         // Basic validation
//         if (!name || !phone || !email || !technicianType ||
//             !designation || !department || !dateOfJoining || workingDays === undefined) {
//             throw new ApiError(400, "All required fields must be provided");
//         }

//         // Engineer-specific tool validation
//         if (technicianType === "engineer") {
//             if (!tools || !Array.isArray(tools) || tools.length === 0) {
//                 throw new ApiError(400, "Engineer must be assigned at least one tool.");
//             }

//             // 🔹 Check each tool's status before assigning
//             for (const t of tools) {
//                 const toolDoc = await Tool.findById(t.toolId);

//                 if (!toolDoc) {
//                     throw new ApiError(404, `Tool with ID ${t.toolId} not found`);
//                 }

//                 if (toolDoc.toolStatus === "assigned") {
//                     throw new ApiError(400, `Tool ${toolDoc.nomenclature} (Serial: ${toolDoc.SrNo}) is already assigned to another employee`);
//                 }
//             }
//         }

//         // Create new employee
//         const employee = new Employee({
//             name,
//             phone,
//             email,
//             technicianType,
//             status,
//             designation,
//             department,
//             dateOfJoining,
//             workingDays,
//             tools: technicianType === "engineer" ? tools : [],
//         });

//         await employee.save();

//         // 🔹 Update tool status if assigned to engineer
//         if (technicianType === "engineer") {
//             for (const t of tools) {
//                 await Tool.findByIdAndUpdate(
//                     t.toolId,
//                     {
//                         toolStatus: "assigned",
//                         technician: employee._id
//                     },
//                     { new: true }
//                 );
//             }
//         }

//         console.log("🚀 ~ employee:", employee);

//         return res.status(201).json(
//             new ApiResponse(201, employee, "Employee created successfully")
//         );
//     } catch (error) {
//         throw new ApiError(500, error.message || "Failed to create employee");
//     }
// });

// const add = asyncHandler(async (req, res) => {
//     try {
//         const {
//             name,
//             phone,
//             email,
//             technicianType,
//             status,
//             tools,
//             designation,
//             department,
//             dateOfJoining,
//             workingDays,
//             password,
//         } = req.body;

//         // Basic validation
//         if (!name || !phone || !email || !technicianType ||
//             !designation || !department || !dateOfJoining || workingDays === undefined) {
//             throw new ApiError(400, "All required fields must be provided");
//         }

//         // 🔹 Password required only for office-staff
//         if (technicianType === "office-staff" && !password) {
//             throw new ApiError(400, "Password is required for office staff");
//         }

//         // Engineer-specific tool validation
//         if (technicianType === "engineer") {
//             if (!tools || !Array.isArray(tools) || tools.length === 0) {
//                 throw new ApiError(400, "Engineer must be assigned at least one tool.");
//             }

//             for (const t of tools) {
//                 const toolDoc = await Tool.findById(t.toolId);
//                 if (!toolDoc) {
//                     throw new ApiError(404, `Tool with ID ${t.toolId} not found`);
//                 }
//                 if (toolDoc.toolStatus === "assigned") {
//                     throw new ApiError(400, `Tool ${toolDoc.nomenclature} (Serial: ${toolDoc.SrNo}) is already assigned`);
//                 }
//             }
//         }

//         // 🔹 Only office-staff password is saved (no hashing)
//         const employeeData = {
//             name,
//             phone,
//             email,
//             technicianType,
//             status,
//             designation,
//             department,
//             dateOfJoining,
//             workingDays,
//             tools: technicianType === "engineer" ? tools : [],
//         };
//         if (technicianType === "office-staff") {
//             employeeData.password = password;
//         }

//         // Create new employee
//         const employee = new Employee(employeeData);
//         await employee.save();

//         // Update tool status if assigned
//         if (technicianType === "engineer") {
//             for (const t of tools) {
//                 await Tool.findByIdAndUpdate(t.toolId, {
//                     toolStatus: "assigned",
//                     technician: employee._id
//                 }, { new: true });
//             }
//         }

//         return res.status(201).json(new ApiResponse(201, employee, "Employee created successfully"));
//     } catch (error) {
//         throw new ApiError(500, error.message || "Failed to create employee");
//     }
// });


// const add = asyncHandler(async (req, res) => {
//     try {
//         const {
//             name,
//             phone,
//             email,
//             technicianType,
//             status,
//             tools,
//             designation,
//             department,
//             dateOfJoining,
//             workingDays,
//             password,
//         } = req.body;

//         // ✅ Basic validation
//         if (
//             !name ||
//             !phone ||
//             !email ||
//             !technicianType ||
//             !designation ||
//             !department ||
//             !dateOfJoining ||
//             workingDays === undefined
//         ) {
//             throw new ApiError(400, "All required fields must be provided");
//         }

//         // ✅ Check duplicate email
//         const existingEmployee = await Employee.findOne({ email });
//         if (existingEmployee) {
//             throw new ApiError(400, "Employee with this email already exists");
//         }

//         // ✅ Password required for office-staff only
//         let hashedPassword = undefined;
//         if (technicianType === "office-staff") {
//             if (!password) {
//                 throw new ApiError(400, "Password is required for office staff");
//             }
//             hashedPassword = await bcrypt.hash(password, 10);
//         }

//         // ✅ Engineer-specific tool validation
//         if (technicianType === "engineer") {
//             if (!tools || !Array.isArray(tools) || tools.length === 0) {
//                 throw new ApiError(400, "Engineer must be assigned at least one tool.");
//             }

//             for (const t of tools) {
//                 const toolDoc = await Tool.findById(t.toolId);
//                 if (!toolDoc) {
//                     throw new ApiError(404, `Tool with ID ${t.toolId} not found`);
//                 }
//                 if (toolDoc.toolStatus === "assigned") {
//                     throw new ApiError(
//                         400,
//                         `Tool ${toolDoc.nomenclature} (Serial: ${toolDoc.SrNo}) is already assigned`
//                     );
//                 }
//             }
//         }

//         // ✅ Build employee data
//         const employeeData = {
//             name,
//             phone,
//             email,
//             technicianType,
//             status,
//             designation,
//             department,
//             dateOfJoining,
//             workingDays,
//             tools: technicianType === "engineer" ? tools : [],
//         };

//         if (technicianType === "office-staff") {
//             employeeData.password = hashedPassword;
//         }

//         // ✅ Create employee
//         const employee = new Employee(employeeData);
//         console.log("🚀 ~ employee:", employee)
//         await employee.save();

//         // ✅ Update tool status if assigned
//         if (technicianType === "engineer") {
//             for (const t of tools) {
//                 await Tool.findByIdAndUpdate(
//                     t.toolId,
//                     { toolStatus: "assigned", technician: employee._id },
//                     { new: true }
//                 );
//             }
//         }

//         return res
//             .status(201)
//             .json(new ApiResponse(201, employee, "Employee created successfully"));
//     } catch (error) {
//         throw new ApiError(500, error.message || "Failed to create employee");
//     }
// });

// const add = asyncHandler(async (req, res) => {
//     try {
//         const {
//             name,
//             phone,
//             email,
//             technicianType,
//             status,
//             tools,
//             designation,
//             department,
//             dateOfJoining,
//             workingDays,
//             password,
//         } = req.body;

//         // ✅ Basic validation
//         if (
//             !name ||
//             !phone ||
//             !email ||
//             !technicianType ||
//             !designation ||
//             !department ||
//             !dateOfJoining ||
//             workingDays === undefined
//         ) {
//             throw new ApiError(400, "All required fields must be provided");
//         }

//         // ✅ Check duplicate email
//         const existingEmail = await Employee.findOne({ email });
//         if (existingEmail) {
//             throw new ApiError(400, "Employee with this email already exists");
//         }

//         // ✅ Check duplicate phone
//         const existingPhone = await Employee.findOne({ phone });
//         if (existingPhone) {
//             throw new ApiError(400, "Phone number already exists");
//         }

//         // ✅ Password required for office-staff only
//         let hashedPassword = undefined;
//         if (technicianType === "office-staff") {
//             if (!password) {
//                 throw new ApiError(400, "Password is required for office staff");
//             }
//             hashedPassword = await bcrypt.hash(password, 10);
//         }

//         // ✅ Engineer-specific tool validation
//         if (technicianType === "engineer") {
//             if (!tools || !Array.isArray(tools) || tools.length === 0) {
//                 throw new ApiError(400, "Engineer must be assigned at least one tool.");
//             }

//             for (const t of tools) {
//                 const toolDoc = await Tool.findById(t.toolId);
//                 if (!toolDoc) {
//                     throw new ApiError(404, `Tool with ID ${t.toolId} not found`);
//                 }
//                 if (toolDoc.toolStatus === "assigned") {
//                     throw new ApiError(
//                         400,
//                         `Tool ${toolDoc.nomenclature} (Serial: ${toolDoc.SrNo}) is already assigned`
//                     );
//                 }
//             }
//         }

//         // ✅ Build employee data
//         const employeeData = {
//             name,
//             phone,
//             email,
//             technicianType,
//             status,
//             designation,
//             department,
//             dateOfJoining,
//             workingDays,
//             tools: technicianType === "engineer" ? tools : [],
//         };

//         if (technicianType === "office-staff") {
//             employeeData.password = hashedPassword;
//         }

//         // ✅ Create employee
//         const employee = new Employee(employeeData);

//         try {
//             await employee.save();
//         } catch (err) {
//             // Handle MongoDB duplicate key error
//             if (err.code === 11000) {
//                 if (err.keyPattern?.phone) {
//                     throw new ApiError(400, "Phone number already exists");
//                 }
//                 if (err.keyPattern?.email) {
//                     throw new ApiError(400, "Email already exists");
//                 }
//             }
//             throw err;
//         }

//         // ✅ Update tool status if assigned
//         if (technicianType === "engineer") {
//             for (const t of tools) {
//                 await Tool.findByIdAndUpdate(
//                     t.toolId,
//                     { toolStatus: "assigned", technician: employee._id },
//                     { new: true }
//                 );
//             }
//         }

//         return res
//             .status(201)
//             .json(new ApiResponse(201, employee, "Employee created successfully"));

//     } catch (error) {
//         throw new ApiError(error.statusCode || 500, error.message || "Failed to create employee");
//     }
// });

const add = asyncHandler(async (req, res) => {
    try {
        const {
            name,
            phone,
            email,
            technicianType,
            status,
            tools,
            designation,
            department,
            dateOfJoining,
            workingDays,
            password,
        } = req.body;
        console.log("🚀 ~ req.body:", req.body);

        // ✅ Parse tools if it's a JSON string
        let parsedTools = tools;
        if (typeof tools === "string") {
            try {
                parsedTools = JSON.parse(tools);
            } catch (err) {
                throw new ApiError(400, "Invalid JSON format for tools");
            }
        }

        // ✅ Basic validation
        if (
            !name ||
            !phone ||
            !email ||
            !technicianType ||
            !designation ||
            !department ||
            !dateOfJoining ||
            workingDays === undefined
        ) {
            throw new ApiError(400, "All required fields must be provided");
        }

        // ✅ Check duplicate email and phone
        const [existingEmail, existingPhone] = await Promise.all([
            Employee.findOne({ email }),
            Employee.findOne({ phone })
        ]);
        if (existingEmail) throw new ApiError(400, "Employee with this email already exists");
        if (existingPhone) throw new ApiError(400, "Phone number already exists");

        // ✅ Password required for office-staff
        let hashedPassword;
        if (technicianType === "office-staff") {
            if (!password) {
                throw new ApiError(400, "Password is required for office staff");
            }
            hashedPassword = await bcrypt.hash(password, 10);
        }

    
        // ✅ Engineer optional tools validation
        if (technicianType === "engineer" && parsedTools?.length > 0) {
            for (const t of parsedTools) {
                const toolDoc = await Tool.findById(t.toolId);
                if (!toolDoc) {
                    throw new ApiError(404, `Tool with ID ${t.toolId} not found`);
                }
                if (toolDoc.toolStatus === "assigned") {
                    throw new ApiError(
                        400,
                        `Tool ${toolDoc.nomenclature} (Serial: ${toolDoc.SrNo}) is already assigned`
                    );
                }
            }
        }

        // ✅ Handle document uploads for engineer
        let uploadedDocs = {};
        if (technicianType === "engineer" && req.files) {
            const fileKeys = ["doc1", "doc2", "doc3"];
            for (const key of fileKeys) {
                if (req.files[key] && req.files[key][0]) {
                    const uploadResult = await uploadToS3(req.files[key][0]);
                    uploadedDocs[key] = uploadResult.url;
                }
            }
        }

        // ✅ Build employee data
        const employeeData = {
            name,
            phone,
            email,
            technicianType,
            status,
            designation,
            department,
            dateOfJoining,
            workingDays,
            tools: technicianType === "engineer" ? parsedTools : [],
            ...uploadedDocs,
        };
        console.log("🚀 ~ employeeData:", employeeData)

        if (technicianType === "office-staff") {
            employeeData.password = hashedPassword;
        }

        // ✅ Create employee
        const employee = new Employee(employeeData);
        console.log("🚀 ~ employee:", employee)
        await employee.save();

        // ✅ Update tool status if assigned
        if (technicianType === "engineer") {
            for (const t of parsedTools) {
                await Tool.findByIdAndUpdate(
                    t.toolId,
                    { toolStatus: "assigned", technician: employee._id },
                    { new: true }
                );
            }
        }

        return res.status(201).json(
            new ApiResponse(201, employee, "Employee created successfully")
        );

    } catch (error) {
        console.error("Add employee error:", error);
        throw new ApiError(error.statusCode || 500, error.message || "Failed to create employee");
    }
});



//not updated
const getById = asyncHandler(async (req, res) => {
    try {
        const { id } = req.params;

        const technician = await Employee.findById(id)
            .populate({
                path: "tools.toolId", // path inside the array
                select: "toolId nomenclature manufacturer model SrNo calibrationCertificateNo"
            })
            .lean(); // optional for plain JS object

        if (!technician) {
            throw new ApiError(404, "Technician not found");
        }

        return res.status(200).json(new ApiResponse(200, technician, "Technician fetched successfully"));
    } catch (error) {
        throw new ApiError(500, error.message || "Failed to fetch technician");
    }
});


const getAllEmployees = asyncHandler(async (req, res) => {
    try {
        const employees = await Technician.find()
            // .sort({ createdAt: -1 })
            // .populate({
            //     path: "tools.toolId",
            //     select: "nomenclature manufacturer model"
            // });
            .sort({
                status: 1,
                createdAt: -1
            })
            .select("-password")
            .populate({
                path: "tools.toolId",
                select: "nomenclature manufacturer model"
            });

        console.log("🚀 ~ employees:", employees);

        return res.status(200).json(new ApiResponse(200, employees, "All technicians fetched successfully"));
    } catch (error) {
        throw new ApiError(500, error.message || "Failed to fetch technicians");
    }
});


const getAll = asyncHandler(async (req, res) => {
    try {
        const technicians = await Technician.find({ technicianType: "engineer" })
        console.log("🚀 ~ technicians:", technicians)
        // .populate("tools");
        // console.log("🚀 ~ technicians:", technicians)

        return res.status(200).json(new ApiResponse(200, technicians, "All technicians fetched successfully"));
    } catch (error) {
        throw new ApiError(500, error.message || "Failed to fetch technicians");
    }
});



// const updateById = asyncHandler(async (req, res) => {
//     try {
//         const { id } = req.params;
//         const updateData = req.body;

//         if (updateData.technicianType === "engineer" && (!updateData.tools || updateData.tools.length === 0)) {
//             throw new ApiError(400, "Engineer must be assigned at least one tool.");
//         }

//         const updatedTechnician = await Technician.findByIdAndUpdate(id, updateData, { new: true }).populate("tools");
//         if (!updatedTechnician) {
//             throw new ApiError(404, "Technician not found");
//         }

//         return res.status(200).json(new ApiResponse(200, updatedTechnician, "Technician updated successfully"));
//     } catch (error) {
//         throw new ApiError(500, error.message || "Failed to update technician");
//     }
// });

export const updateById = asyncHandler(async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        const employee = await Employee.findById(id);
        if (!employee) {
            throw new ApiError(404, "Employee not found");
        }

        // Parse tools if JSON string
        let parsedTools = updateData.tools;
        if (typeof parsedTools === "string") {
            try {
                parsedTools = JSON.parse(parsedTools);
            } catch {
                throw new ApiError(400, "Invalid JSON format for tools");
            }
        }

        // Handle document uploads
        const docKeys = ["doc1", "doc2", "doc3"];
        const updatedDocs = {};

        if (req.files) {
            for (const key of docKeys) {
                if (req.files[key]?.[0]) {
                    const uploadResult = await uploadToS3(req.files[key][0]);
                    updatedDocs[key] = uploadResult.url;
                }
            }
        }

        // Keep old docs if not replaced
        for (const key of docKeys) {
            updateData[key] = updatedDocs[key] || employee[key] || null;
        }

        // === TOOL LOGIC (Optional for engineers) ===
        if (updateData.technicianType === "engineer") {

            if (Array.isArray(parsedTools)) {
                // Remove old assigned tools
                await Tool.updateMany(
                    { technician: employee._id },
                    { $set: { technician: null, toolStatus: "unassigned" } }
                );

                // Assign new tools
                for (const t of parsedTools) {
                    await Tool.findByIdAndUpdate(
                        t.toolId,
                        {
                            technician: employee._id,
                            toolStatus: "assigned",
                            submitDate: new Date(),
                        }
                    );
                }

                updateData.tools = parsedTools;

            } else {
                // If no tools provided, keep existing assigned tools
                updateData.tools = employee.tools;
            }

        } else {
            // If role changed to office-staff, clear all tools
            updateData.tools = [];
            await Tool.updateMany(
                { technician: employee._id },
                { $set: { technician: null, toolStatus: "unassigned" } }
            );
        }

        const nextType = String(updateData.technicianType || employee.technicianType || "")
            .toLowerCase()
            .replace(/\s+/g, "-");
        if (updateData.technicianType) {
            updateData.technicianType = nextType;
        }

        if (nextType === "office-staff") {
            if (updateData.password) {
                updateData.password = await bcrypt.hash(String(updateData.password), 10);
            } else {
                delete updateData.password;
                const changingToOfficeStaff = employee.technicianType !== "office-staff";
                if (changingToOfficeStaff && !employee.password) {
                    throw new ApiError(400, "Password is required for office staff");
                }
            }
        } else {
            delete updateData.password;
        }

        // Save employee
        const updatedEmployee = await Employee.findByIdAndUpdate(id, updateData, {
            new: true,
        }).populate({
            path: "tools.toolId",
            select: "toolId nomenclature manufacturer model SrNo calibrationCertificateNo",
        });

        return res
            .status(200)
            .json(new ApiResponse(200, updatedEmployee, "Employee updated successfully"));

    } catch (error) {
        console.error("❌ Update employee error:", error);

        // ── Only this part is changed ──
        if (error.code === 11000) {  // MongoDB duplicate key error
            const field = Object.keys(error.keyValue || {})[0] || "field";
            const value = error.keyValue?.[field] ?? "value";

            const friendlyField = field === "phone" ? "phone number" : field;
            console.log("correct");
            
            return res.status(409).json(
                new ApiResponse(
                    409,
                    null,
                    `The ${friendlyField} "${value}" is already used by another employee.`
                )
            );
        }

        // all other errors → keep original behavior
        throw new ApiError(error.statusCode || 500, error.message || "Failed to update employee");
    }
});



const deleteById = asyncHandler(async (req, res) => {
    try {
        // return res.status(200).json({msg:"hi"})
        const { id } = req.params;
        console.log("🚀 ~ id:", id)

        const deletedTechnician = await Technician.findByIdAndDelete(id);
        if (!deletedTechnician) {
            throw new ApiError(404, "Technician not found");
        }

        return res.status(200).json(new ApiResponse(200, deletedTechnician, "Technician deleted successfully"));
    } catch (error) {
        throw new ApiError(500, error.message || "Failed to delete technician");
    }
});
const getUnassignedTools = asyncHandler(async (req, res) => {
    try {
        const tools = await Tools.find({ toolStatus: 'unassigned' }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: tools.length,
            data: tools,
        });
    } catch (error) {

        res.status(500);
        throw new Error('Failed to fetch unassigned tools');
    }
});

const assignedToolByTechnicianId = asyncHandler(async (req, res) => {
    try {
        const { technicianId } = req.params;
        if (!technicianId) {
            throw new ApiError(400, 'Technician ID is required');
        }
        // Find tools where technician field matches the given ID
        const tools = await Tools.find({ technician: technicianId });
        console.log("🚀 ~ tools:", tools)
        if (!tools || tools.length === 0) {
            throw new ApiError(404, 'No tools assigned to this technician');
        }
        return res
            .status(200)
            .json(new ApiResponse(200, tools, 'Assigned tools fetched successfully'));
    } catch (error) {
        // Pass error to global error handler middleware
        res
            .status(error.statusCode || 500)
            .json(
                new ApiError(
                    error.statusCode || 500,
                    error.message || 'Internal Server Error',
                    error.errors || [],
                    error.stack
                )
            );
    }
});

const getAllOfficeStaff = asyncHandler(async (req, res) => {
    try {
        const officeStaff = await Employee.find({ technicianType: 'office-staff' }).select("-password"); // exclude password

        if (!officeStaff || officeStaff.length === 0) {
            throw new ApiError(404, "No office staff found");
        }

        return res.status(200).json(new ApiResponse(200, officeStaff, "Office staff fetched successfully"));
    } catch (error) {
        throw new ApiError(500, error.message || "Failed to fetch office staff");
    }
});

// const getAllEngineers = asyncHandler(async (req, res) => {
//     try {
//         const engineers = await Employee.find({ technicianType: 'engineer' }).select("-password");

//         if (!engineers || engineers.length === 0) {
//             throw new ApiError(404, "No engineers found");
//         }

//         return res.status(200).json(new ApiResponse(200, engineers, "Engineers fetched successfully"));
//     } catch (error) {
//         throw new ApiError(500, error.message || "Failed to fetch engineers");
//     }
// });

// const machineDetails = asyncHandler(async (req, res) => {
//     try {
//         const {employeeId,orderId,serviceId}=req.body;

//     } catch (error) {

//     }
// })


//qa raw --assign engineer

//admin api
// const getTripsWithExpensesByTechnician = asyncHandler(async (req, res) => {
//     try {
//         const { technicianId } = req.params;

//         // 1. Get all trips for this technician with their expenses populated
//         const trips = await tripModel.find({ technician: technicianId })
//             .populate({
//                 path: "expenses",
//                 select: "typeOfExpense amount date screenshot remarks" // correct fields from Expense schema
//             })
//             .select("tripName startDate endDate remarks expenses tripstatus")
//             .lean();

//         // 2. Get technician's AdvanceAccount (global balance)
//         const advanceAccount = await advanceAccountModel.findOne({ technician: technicianId }).lean();

//         const currentDate = new Date();

//         // 3. Update tripstatus & calculate per-trip totals
//         trips.forEach(trip => {
//             if (trip.endDate && trip.endDate < currentDate) {
//                 trip.tripstatus = "completed";
//             } else if (!trip.tripstatus) {
//                 trip.tripstatus = "ongoing";
//             }

//             // calculate trip total expense
//             const tripTotalExpense = trip.expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
//             trip.tripTotalExpense = tripTotalExpense;
//         });

//         res.status(200).json({
//             success: true,
//             data: {
//                 trips,
//                 advanceAccount: advanceAccount || {
//                     advancedAmount: 0,
//                     totalExpense: 0,
//                     balance: 0
//                 }
//             }
//         });
//     } catch (error) {
//         console.error("Error fetching trips with expenses:", error);
//         res.status(500).json({
//             success: false,
//             message: "Server error fetching trips with expenses",
//             error: error.message
//         });
//     }
// });

const getTripsWithExpensesByTechnician = asyncHandler(async (req, res) => {
    try {
        const { technicianId } = req.params;

        // 1️⃣ Get all trips for this technician
        const trips = await tripModel.find({ technician: technicianId })
            .select("tripName startDate endDate remarks tripstatus tripTotalExpense")
            .sort({ createdAt: -1 })
            .lean();

        const currentDate = new Date();

        // 2️⃣ For each trip, fetch expenses & update totals
        for (let trip of trips) {
            const expenses = await expenseModel.find({ trip: trip._id })
                .select("typeOfExpense requiredAmount date screenshot remarks createdAt")
                .sort({ createdAt: -1 })
                .lean();

            // Map to include screenshot URL
            trip.expenses = expenses.map(exp => ({
                _id: exp._id,
                typeOfExpense: exp.typeOfExpense,
                requiredAmount: exp.requiredAmount,
                date: exp.date,
                remarks: exp.remarks,
                screenshotUrl: exp.screenshot || null,
                createdAt: exp.createdAt
            }));

            // Update trip status
            if (trip.endDate && trip.endDate < currentDate) {
                trip.tripstatus = "completed";
            } else if (!trip.tripstatus) {
                trip.tripstatus = "ongoing";
            }

            // Calculate total expense
            const tripTotalExpense = expenses.reduce(
                (sum, exp) => sum + (exp.requiredAmount || 0),
                0
            );
            trip.tripTotalExpense = tripTotalExpense;

            // Persist updated trip totals/status in DB
            await tripModel.findByIdAndUpdate(trip._id, {
                tripstatus: trip.tripstatus,
                tripTotalExpense
            });
        }

        // 3️⃣ Get technician’s global AdvanceAccount
        const advanceAccount = await advanceAccountModel.findOne({ technician: technicianId }).lean();

        res.status(200).json({
            success: true,
            data: {
                trips,
                advanceAccount: advanceAccount || {
                    advancedAmount: 0,
                    totalExpense: 0,
                    balance: 0
                }
            }
        });

    } catch (error) {
        console.error("Error fetching trips with expenses:", error);
        res.status(500).json({
            success: false,
            message: "Server error fetching trips with expenses",
            error: error.message
        });
    }
});

//all mobile APIS
// const createTripByTechnicianId = asyncHandler(async (req, res) => {
//     try {
//         const { technicianId } = req.params;
//         const tripData = req.body;
//         // Create trip
//         const newTrip = await tripModel.create({
//             ...tripData,
//             technician: technicianId
//         });

//         // Find technician's expense (or create one if not exists)
//         let expense = await expenseModel.findOne({ technician: technicianId });

//         if (!expense) {
//             expense = new expenseModel({
//                 technician: technicianId,
//                 advancedAmount: 0,
//                 balance: 0,
//                 totalExpense: 0,
//                 typeOfExpense: "other",
//                 date: new Date()
//             });
//             await expense.save();
//         }

//         // Link expense to trip
//         newTrip.expenses.push(expense._id);
//         await newTrip.save();

//         res.status(201).json({
//             success: true,
//             message: "Trip created successfully",
//             data: {
//                 trip: newTrip,
//                 expense
//             }
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: error.message || "Error creating trip"
//         });
//     }
// });

const createTripByTechnicianId = asyncHandler(async (req, res) => {
    try {
        const { technicianId } = req.params;
        const tripData = req.body;

        // ✅ Create a new trip assigned to technician
        const newTrip = await tripModel.create({
            ...tripData,
            technician: technicianId,
        });

        // ✅ Ensure AdvanceAccount exists for technician
        let account = await advanceAccountModel.findOne({ technician: technicianId });

        if (!account) {
            account = new advanceAccountModel({
                technician: technicianId,
                advancedAmount: 0,
                balance: 0,
                totalExpense: 0,
            });
            await account.save();
        }

        res.status(201).json({
            success: true,
            message: "Trip created successfully",
            data: {
                trip: newTrip,
                advanceAccount: account,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || "Error creating trip",
        });
    }
});

//patche
const updateTripByTechnicianIdAndTripId = asyncHandler(async (req, res) => {
    try {
        const { technicianId, tripId } = req.params;
        const updateData = req.body;

        Object.keys(updateData).forEach(key => {
            if (typeof updateData[key] === 'string') {
                updateData[key] = updateData[key].trim();
            }
        });

        // Update trip and populate expenses
        const updatedTrip = await tripModel.findOneAndUpdate(
            { _id: tripId, technician: technicianId },
            { $set: updateData },
            { new: true, runValidators: true }
        )
            .populate({
                path: "expenses",
                select: "typeOfExpense requiredAmount date screenshot remarks createdAt"
            });

        if (!updatedTrip) {
            return res.status(404).json({
                success: false,
                message: "Trip not found for the given technician"
            });
        }

        res.status(200).json({
            success: true,
            message: "Trip updated successfully",
            data: updatedTrip
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || "Error updating trip"
        });
    }
});


const getAllTripsByTechnician = asyncHandler(async (req, res) => {
    try {
        const { technicianId } = req.params;
        const trips = await tripModel.find({ technician: technicianId })
            .select("tripName startDate endDate remarks") // return only required fields
            .lean();

        res.status(200).json({
            success: true,
            data: trips
        });
    } catch (error) {
        console.error("Error fetching trips:", error);
        res.status(500).json({
            success: false,
            message: "Server error fetching trips",
            error: error.message
        });
    }
});
const addExpenseByTechnicianAndTripId = asyncHandler(async (req, res) => {
    try {
        const { technicianId, tripId } = req.params
    } catch (error) {

    }
})
// Add expense for a technician's trip



// export const addTripExpense = asyncHandler(async (req, res) => {
//     const { tripId, technicianId } = req.params;
//     const { requiredAmount, typeOfExpense, screenshot, date } = req.body;

//     // validate
//     const amt = Number(requiredAmount);
//     if (!amt || isNaN(amt) || amt <= 0) {
//         return res.status(400).json({ success: false, message: "Please provide a valid requiredAmount (> 0)." });
//     }

//     // find trip
//     const trip = await tripModel.findById(tripId).populate("expenses");
//     if (!trip) return res.status(404).json({ success: false, message: "Trip not found." });
//     // ensure technician is assigned to this trip
//     if (!trip.technician || trip.technician.toString() !== technicianId) {
//         return res.status(400).json({ success: false, message: "Technician is not assigned to this trip." });
//     }
//     // find technician's advance account
//     const account = await expenseModel.findOne({ technician: technicianId, advancedAmount: { $exists: true } });
//     console.log("🚀 ~ account:", account)
//     if (!account) {
//         return res.status(400).json({
//             success: false,
//             message: "No advance account found for this technician. Admin must add advanced amount first."
//         });
//     }
//     // check balance
//     const currentBalance =
//         account.balance != null
//             ? Number(account.balance)
//             : Number(account.advancedAmount || 0) - Number(account.totalExpense || 0);

//     if (amt > currentBalance) {
//         return res.status(400).json({ success: false, message: "Not enough balance." });
//     }

//     // update account totals
//     account.totalExpense = (account.totalExpense || 0) + amt;
//     account.balance = currentBalance - amt;
//     await account.save();



//     // create transaction expense (record for this trip)
//     const transaction = await expenseModel.create({
//         requiredAmount: amt,
//         typeOfExpense,
//         screenshot,
//         technician: technicianId,
//         totalExpense: amt,   // per-record
//         balance: account.balance
//     });

//     // attach transaction to trip
//     trip.expenses.push(transaction._id);
//     await trip.save();

//     // 🔑 Calculate total expense for this trip
//     const tripExpenses = await expenseModel.find({ _id: { $in: trip.expenses } });
//     const tripTotalExpense = tripExpenses.reduce((sum, exp) => sum + (exp.requiredAmount || 0), 0);

//     return res.status(201).json({
//         success: true,
//         message: "Expense added successfully",
//         data: {
//             tripId: trip._id,
//             transaction,
//             accountSummary: {
//                 advancedAmount: account.advancedAmount,
//                 totalExpense: account.totalExpense, // overall technician
//                 balance: account.balance
//             },
//             tripSummary: {
//                 tripTotalExpense // ✅ total just for this trip
//             },
//             submittedData: {
//                 requiredAmount, typeOfExpense, screenshot, date
//             }
//         }
//     });
// });

// const addTripExpense = asyncHandler(async (req, res) => {
//     const { tripId, technicianId } = req.params;
//     const { requiredAmount, typeOfExpense, date, remarks } = req.body;
//     const file = req.file; // multer puts the file here

//     // validate
//     const amt = Number(requiredAmount);
//     if (!amt || isNaN(amt) || amt <= 0) {
//         return res.status(400).json({
//             success: false,
//             message: "Please provide a valid amount (> 0)."
//         });
//     }

//     // find trip
//     const trip = await tripModel.findById(tripId).populate("expenses");
//     if (!trip) {
//         return res.status(404).json({ success: false, message: "Trip not found." });
//     }
//     if (trip.tripstatus === "completed") {
//         return res.status(400).json({ success: false, message: "Cannot add expenses to a completed trip." });
//     }
//     if (!trip.technician || trip.technician.toString() !== technicianId) {
//         return res.status(400).json({ success: false, message: "Technician is not assigned to this trip." });
//     }

//     // find technician's advance account
//     const account = await advanceAccountModel.findOne({ technician: technicianId });
//     if (!account) {
//         return res.status(400).json({
//             success: false,
//             message: "No advance account found for this technician. Admin must add advanced amount first."
//         });
//     }

//     // check balance
//     if (amt > account.balance) {
//         return res.status(400).json({ success: false, message: "Not enough balance." });
//     }

//     // upload screenshot if present
//     let screenshotUrl = null;
//     if (file) {
//         const { url } = await uploadToS3(file);
//         screenshotUrl = url;
//     }

//     // update account totals
//     account.totalExpense += amt;
//     account.balance -= amt;
//     await account.save();

//     // create expense linked to trip
//     const expense = await expenseModel.create({
//         trip: tripId,
//         typeOfExpense,
//         requiredAmount: amt,
//         date: date || new Date(),
//         screenshot: screenshotUrl,
//         remarks
//     });

//     // attach expense to trip
//     trip.expenses.push(expense._id);
//     await trip.save();

//     // calculate total expense for this trip
//     const tripExpenses = await expenseModel.find({ _id: { $in: trip.expenses } });
//     const tripTotalExpense = tripExpenses.reduce((sum, exp) => sum + (exp.requiredAmount || 0), 0);

//     return res.status(201).json({
//         success: true,
//         message: "Expense added successfully",
//         data: {
//             tripId: trip._id,
//             expense,
//             accountSummary: {
//                 advancedAmount: account.advancedAmount,
//                 totalExpense: account.totalExpense,
//                 balance: account.balance
//             },
//             tripSummary: { tripTotalExpense },
//             submittedData: { requiredAmount, typeOfExpense, date, remarks, screenshotUrl }
//         }
//     });
// });

// const addTripExpense = asyncHandler(async (req, res) => {
//     const { tripId, technicianId } = req.params;
//     const { requiredAmount, typeOfExpense, date, remarks } = req.body;
//     console.log("🚀 ~ req.body:", req.body)
//     const file = req.file;

//     // Validate amount
//     const amt = Number(requiredAmount);
//     if (!amt || isNaN(amt) || amt <= 0) {
//         return res.status(400).json({
//             success: false,
//             message: "Please provide a valid amount (> 0)."
//         });
//     }

//     // Find trip
//     const trip = await tripModel.findById(tripId).populate("expenses");
//     if (!trip) {
//         return res.status(404).json({ success: false, message: "Trip not found." });
//     }

//     if (trip.tripstatus === "completed") {
//         return res.status(400).json({ success: false, message: "Cannot add expenses to a completed trip." });
//     }

//     if (!trip.technician || trip.technician.toString() !== technicianId) {
//         return res.status(400).json({ success: false, message: "Technician is not assigned to this trip." });
//     }

//     // ✅ Validate date range
//     const expenseDate = new Date(date);
//     const startDate = new Date(trip.startDate);
//     const endDate = new Date(trip.endDate);

//     // Normalize dates to YYYY-MM-DD (ignore time)
//     const normalizeDate = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

//     const expDateOnly = normalizeDate(expenseDate);
//     const startDateOnly = normalizeDate(startDate);
//     const endDateOnly = normalizeDate(endDate);

//     if (expDateOnly < startDateOnly || expDateOnly > endDateOnly) {
//         return res.status(400).json({
//             success: false,
//             message: `Expense date must be between ${startDateOnly.toLocaleDateString("en-GB")} and ${endDateOnly.toLocaleDateString("en-GB")}.`
//         });
//     }

//     // Find technician's advance account
//     const account = await advanceAccountModel.findOne({ technician: technicianId });
//     if (!account) {
//         return res.status(400).json({
//             success: false,
//             message: "No advance account found for this technician. Admin must add advanced amount first."
//         });
//     }

//     // Check balance
//     if (amt > account.balance) {
//         return res.status(400).json({ success: false, message: "Not enough balance." });
//     }

//     // Upload screenshot if present
//     let screenshotUrl = null;
//     if (file) {
//         const { url } = await uploadToS3(file);
//         screenshotUrl = url;
//     }

//     // Update account totals
//     account.totalExpense += amt;
//     account.balance -= amt;
//     await account.save();

//     // Create expense linked to trip
//     const expense = await expenseModel.create({
//         trip: tripId,
//         typeOfExpense,
//         requiredAmount: amt,
//         date: expenseDate,
//         screenshot: screenshotUrl,
//         remarks
//     });

//     // Attach expense to trip
//     trip.expenses.push(expense._id);
//     await trip.save();

//     // Calculate total expense for this trip
//     const tripExpenses = await expenseModel.find({ _id: { $in: trip.expenses } });
//     const tripTotalExpense = tripExpenses.reduce((sum, exp) => sum + (exp.requiredAmount || 0), 0);

//     return res.status(201).json({
//         success: true,
//         message: "Expense added successfully",
//         data: {
//             tripId: trip._id,
//             expense,
//             accountSummary: {
//                 advancedAmount: account.advancedAmount,
//                 totalExpense: account.totalExpense,
//                 balance: account.balance
//             },
//             tripSummary: { tripTotalExpense },
//             submittedData: { requiredAmount, typeOfExpense, date, remarks, screenshotUrl }
//         }
//     });
// });



const addTripExpense = asyncHandler(async (req, res) => {
    const { tripId, technicianId } = req.params;
    console.log(tripId,technicianId,"trip id tech id")
    const { requiredAmount, typeOfExpense, date, remarks } = req.body;
    const file = req.file;

    // Validate amount
    const amt = Number(requiredAmount);
    if (!amt || isNaN(amt) || amt <= 0) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid amount (> 0)."
        });
    }

    // Find trip
    const trip = await tripModel.findById(tripId).populate("expenses");
    if (!trip) {
        return res.status(404).json({ success: false, message: "Trip not found." });
    }

    if (trip.tripstatus === "completed") {
        return res.status(400).json({ success: false, message: "Cannot add expenses to a completed trip." });
    }

    if (!trip.technician || trip.technician.toString() !== technicianId) {
        return res.status(400).json({ success: false, message: "Technician is not assigned to this trip." });
    }

    // ✅ Validate date range
    const expenseDate = new Date(date);
    const startDate = new Date(trip.startDate);
    const endDate = new Date(trip.endDate);

    const normalizeDate = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

    const expDateOnly = normalizeDate(expenseDate);
    const startDateOnly = normalizeDate(startDate);
    const endDateOnly = normalizeDate(endDate);

    if (expDateOnly < startDateOnly || expDateOnly > endDateOnly) {
        return res.status(400).json({
            success: false,
            message: `Expense date must be between ${startDateOnly.toLocaleDateString("en-GB")} and ${endDateOnly.toLocaleDateString("en-GB")}.`
        });
    }

    // Find technician's advance account
    const account = await advanceAccountModel.findOne({ technician: technicianId });
    if (!account) {
        return res.status(400).json({
            success: false,
            message: "No advance account found for this technician. Admin must add advanced amount first."
        });
    }

    // Check balance
    if (amt > account.balance) {
        return res.status(400).json({ success: false, message: "Not enough balance." });
    }

    // Upload screenshot if present
    let screenshotUrl = null;
    if (file) {
        const { url } = await uploadToS3(file);
        screenshotUrl = url;
    }

    // Update account totals
    account.totalExpense += amt;
    account.balance -= amt;
    await account.save();

    // Create expense linked to trip
    const expense = await expenseModel.create({
        trip: tripId,
        typeOfExpense,
        requiredAmount: amt,
        date: expenseDate,
        screenshot: screenshotUrl,
        remarks
    });

    // Attach expense to trip
    trip.expenses.push(expense._id);
    await trip.save();

    try {
        await rebuildTrackExpenseForTechnicianDate(technicianId, expenseDate);
    } catch (trackError) {
        console.error("🚀 ~ rebuildTrackExpenseForTechnicianDate ~ error:", trackError);
    }

    // ✅ Mark technician as present on expense date
    const attendanceDate = new Date(expenseDate);
    const startOfDay = new Date(attendanceDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(attendanceDate);
    endOfDay.setHours(23, 59, 59, 999);

    let attendance = await Attendance.findOne({
        employee: technicianId,
        date: { $gte: startOfDay, $lte: endOfDay }
    });

    if (!attendance) {
        attendance = new Attendance({
            employee: technicianId,
            date: new Date(),
            status: 'Present'
        });
        await attendance.save();
    } else {
        // If already exists (maybe Absent), update to Present
        attendance.status = 'Present';
        await attendance.save();
    }

    // Calculate total expense for this trip
    const tripExpenses = await expenseModel.find({ _id: { $in: trip.expenses } });
    const tripTotalExpense = tripExpenses.reduce((sum, exp) => sum + (exp.requiredAmount || 0), 0);

    return res.status(201).json({
        success: true,
        message: "Expense added successfully and technician marked as Present",
        data: {
            tripId: trip._id,
            expense,
            accountSummary: {
                advancedAmount: account.advancedAmount,
                totalExpense: account.totalExpense,
                balance: account.balance
            },
            tripSummary: { tripTotalExpense },
            submittedData: { requiredAmount, typeOfExpense, date, remarks, screenshotUrl }
        }
    });
});


const getTransactionLogs = asyncHandler(async (req, res) => {
    try {
        const { technicianId, tripId } = req.params;
        console.log("🚀 ~ tripId:", tripId)
        console.log("🚀 ~ technicianId:", technicianId)

        if (!technicianId || !tripId) {
            return res.status(400).json({
                success: false,
                message: "technicianId and tripId are required"
            });
        }
        // Find trip with technician and tripId and populate all expenses
        const trip = await tripModel.findOne({
            _id: tripId,
            technician: technicianId,
        }).populate({
            path: "expenses",
            select: "typeOfExpense requiredAmount createdAt date "
        });
        if (!trip) {
            return res.status(404).json({
                success: false,
                message: "Trip not found for given technicianId"
            });
        }
        if (!trip.expenses || trip.expenses.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No expenses found for this trip"
            });
        }

        // Return all expense logs
        return res.status(200).json({
            success: true,
            data: trip.expenses
        });

    } catch (error) {
        console.error("Error fetching transaction logs:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
});

const getTripExpenseByTechnicianTripExpenseId = asyncHandler(async (req, res) => {
    try {
        const { technicianId, tripId, expenseId } = req.params;

        if (!technicianId || !tripId || !expenseId) {
            return res.status(400).json({
                success: false,
                message: "technicianId, tripId, and expenseId are required"
            });
        }
        // Find the trip and populate the specific expense
        const trip = await tripModel.findOne({
            _id: tripId,
            technician: technicianId
        }).populate({
            path: "expenses",
            match: { _id: expenseId }, // filter by expenseId
            select: "typeOfExpense requiredAmount createdAt date screenshot remarks"
        });
        if (!trip) {
            return res.status(404).json({
                success: false,
                message: "Trip not found for the given technicianId"
            });
        }
        if (!trip.expenses || trip.expenses.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Expense not found in this trip"
            });
        }
        // Return the single expense
        return res.status(200).json({
            success: true,
            data: trip.expenses[0] // filtered by expenseId
        });

    } catch (error) {
        console.error("Error fetching trip expense:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
});


const getTripByTechnicianAndTrip = asyncHandler(async (req, res) => {
    try {
        const { technicianId, tripId } = req.params;

        // 1️⃣ Find trip with expenses
        const trip = await tripModel.findOne({
            _id: tripId,
            technician: technicianId
        })
            .populate({
                path: "expenses",
                select: "typeOfExpense requiredAmount date screenshot remarks createdAt"
            })
            .lean();

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: "Trip not found for this technician"
            });
        }

        // 2️⃣ Calculate tripTotalExpense
        const tripTotalExpense = (trip.expenses || []).reduce(
            (sum, exp) => sum + (exp.requiredAmount || 0),
            0
        );

        // 3️⃣ Update trip status (completed/ongoing)
        const currentDate = new Date();
        if (trip.endDate && trip.endDate < currentDate && trip.startDate.toDateString() !== trip.endDate.toDateString()) {
            trip.tripstatus = "completed";
        } else if (!trip.tripstatus) {
            trip.tripstatus = "ongoing";
        }

        // 4️⃣ Save updated status + total expense in DB
        await tripModel.findByIdAndUpdate(trip._id, {
            tripstatus: trip.tripstatus,
            tripTotalExpense
        });

        // 5️⃣ Get technician’s advance account
        const advanceAccount = await advanceAccountModel.findOne({ technician: technicianId }).lean();

        res.status(200).json({
            success: true,
            data: {
                trip: {
                    _id: trip._id,
                    tripName: trip.tripName,
                    startDate: trip.startDate,
                    endDate: trip.endDate,
                    remarks: trip.remarks,
                    tripstatus: trip.tripstatus,
                    tripTotalExpense,
                    expenses: trip.expenses.map(exp => ({
                        _id: exp._id,
                        typeOfExpense: exp.typeOfExpense,
                        requiredAmount: exp.requiredAmount,
                        date: exp.date,
                        remarks: exp.remarks,
                        screenshotUrl: exp.screenshot || null,
                        createdAt: exp.createdAt
                    }))
                },
                advanceAccount: advanceAccount || {
                    advancedAmount: 0,
                    totalExpense: 0,
                    balance: 0
                }
            }
        });
    } catch (error) {
        console.error("Error fetching trip by technician and trip:", error);
        res.status(500).json({
            success: false,
            message: "Server error fetching trip",
            error: error.message
        });
    }
});



export const getAttendanceSummary = asyncHandler(async (req, res) => {
    try {
        const { empId } = req.params;
        const { month, year } = req.query; // month & year from query
        const { totalWorkingDays } = req.body; // 👈 total working days from body
        console.log("🚀 ~ empId:", empId, "month:", month, "year:", year, "totalWorkingDays:", totalWorkingDays);

        // Validate empId
        if (!mongoose.Types.ObjectId.isValid(empId)) {
            return res.status(400).json({ success: false, message: "Invalid empId" });
        }

        // Validate month, year, and totalWorkingDays
        if (!month || !year) {
            return res.status(400).json({ success: false, message: "Month and year are required" });
        }

        if (!totalWorkingDays || isNaN(totalWorkingDays)) {
            return res.status(400).json({ success: false, message: "Total working days are required and must be a number" });
        }

        // Build date range for the month
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0); // last day of month

        // Fetch attendance records for the employee in the month
        const records = await Attendance.find({
            empId,
            date: { $gte: startDate, $lte: endDate }
        });

        const presentDays = records.filter(r => r.status === "present").length;
        const leaveDays = records.filter(r => r.status === "leave").length;

        // Calculate absent days using provided total working days
        const absentDays = Math.max(totalWorkingDays - (presentDays + leaveDays), 0);

        return res.status(200).json({
            success: true,
            data: {
                totalWorkingDays,
                presentDays,
                leaveDays,
                absentDays
            },
            message: "Attendance summary fetched successfully"
        });
    } catch (error) {
        console.error("❌ Error fetching attendance summary:", error);
        res.status(500).json({
            success: false,
            message: error?.message || "Failed to fetch attendance summary"
        });
    }
});

const getAttendanceStatus = asyncHandler(async (req, res) => {
    const { employeeId } = req.params;
    const { date } = req.query; // ex: "2025-10-20"
    console.log("🚀 ~ req.query:", req.query)

    if (!employeeId || !date) {
        return res.status(400).json({ success: false, message: "Employee ID and date are required" });
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Check if attendance exists for that day
    const attendance = await Attendance.findOne({
        employee: employeeId,
        date: { $gte: startOfDay, $lte: endOfDay },
    });

    let status = "Absent"; // default

    if (attendance) {
        status = attendance.status; // "Present", "Absent", etc.
    } else {
        // Check if it's a leave day
        const leave = await Leave.findOne({
            employee: employeeId,
            startDate: { $lte: startOfDay },
            endDate: { $gte: endOfDay },
            status: "Approved",
        });
        if (leave) {
            status = "On Leave";
        } else if (startOfDay.getDay() === 0) {
            status = "Holiday";
        }
    }

    res.status(200).json({ success: true, status });
});

// const getPaymentDetails = asyncHandler(async (req, res) => {
//     try {
//         const { employeeId } = req.params;
//         const { date } = req.query;

//         if (!mongoose.Types.ObjectId.isValid(employeeId)) {
//             return res.status(400).json({ message: "Invalid employee ID" });
//         }

//         if (!date) {
//             return res.status(400).json({ message: "Date query parameter is required" });
//         }

//         const targetDate = new Date(date);
//         if (isNaN(targetDate.getTime())) {
//             return res.status(400).json({ message: "Invalid date format" });
//         }

//         // Find salary record for that employee and date
//         // Matching the month and year of targetDate
//         const salary = await Salary.findOne({
//             employee: employeeId,
//             date: {
//                 $gte: new Date(targetDate.getFullYear(), targetDate.getMonth(), 1),
//                 $lte: new Date(targetDate.getFullYear(), targetDate.getMonth(), 31),
//             },
//         });

//         if (!salary) {
//             return res.status(404).json({ message: "Salary not found for this date" });
//         }

//         return res.status(200).json({
//             employee: salary.employee,
//             date: salary.date,
//             basicSalary: salary.basicSalary,
//             incentive: salary.incentive,
//             leaveWithoutPayDays: salary.leaveWithoutPayDays,
//             leaveDeduction: salary.leaveDeduction,
//             totalSalary: salary.totalSalary,
//             status: salary.status,
//         });
//     } catch (error) {
//         console.error("Error fetching salary:", error);
//         res.status(500).json({ message: "Server error" });
//     }
// });
const getPaymentDetails = asyncHandler(async (req, res) => {
    try {
        const { employeeId } = req.params;
        const { date } = req.query;

        if (!mongoose.Types.ObjectId.isValid(employeeId)) {
            return res.status(400).json({ message: "Invalid employee ID" });
        }

        if (!date) {
            return res.status(400).json({ message: "Date query parameter is required" });
        }

        const targetDate = new Date(date);
        if (isNaN(targetDate.getTime())) {
            return res.status(400).json({ message: "Invalid date format" });
        }

        // Find salary record for that employee and date
        // Matching the month and year of targetDate
        const salary = await Salary.findOne({
            employee: employeeId,
            date: {
                $gte: new Date(targetDate.getFullYear(), targetDate.getMonth(), 1),
                $lte: new Date(targetDate.getFullYear(), targetDate.getMonth(), 31),
            },
        });

        if (!salary) {
            return res.status(404).json({ message: "Salary not found for this date" });
        }

        return res.status(200).json({
            employee: salary.employee,
            date: salary.date,
            basicSalary: salary.basicSalary,
            incentive: salary.incentive,
            leaveWithoutPayDays: salary.leaveWithoutPayDays,
            leaveDeduction: salary.leaveDeduction,
            totalSalary: salary.totalSalary,
            status: salary.status,
        });
    } catch (error) {
        console.error("Error fetching salary:", error);
        res.status(500).json({ message: "Server error" });
    }
});




const getAdvanceAccountByTechnician = asyncHandler(async (req, res) => {
    const { technicianId } = req.params;

    // Check if technician exists
    const technician = await Employee.findById(technicianId);
    if (!technician) {
        return res.status(404).json({ message: "Technician not found" });
    }

    // Find advance account
    const advanceAccount = await AdvanceAccount.findOne({ technician: technicianId });

    if (!advanceAccount) {
        return res.status(404).json({ message: "No advance account found for this technician" });
    }

    res.status(200).json({
        technician: technician.empId,
        advancedAmount: advanceAccount.advancedAmount,
        totalExpense: advanceAccount.totalExpense,
        balance: advanceAccount.balance,
        logs: advanceAccount.logs
    });
});

export const getActiveEngineers = asyncHandler(async (req, res) => {
    try {
        const engineers = await Employee.find({
            status: "active",
            technicianType: "engineer"
        })
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: engineers.length,
            data: engineers
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch active engineers",
            error: error.message
        });
    }
});

export const getActiveStaffs = asyncHandler(async (req, res) => {
    try {
        const staffs = await Employee.find({
            status: "active",
            technicianType: "office-staff"
        })
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: staffs.length,
            data: staffs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch active staffs",
            error: error.message
        });
    }
});


export const getAllActiveEmployees = asyncHandler(async (req, res) => {
    try {
        const { technicianType } = req.query;
        // technicianType can be: "engineer" | "office-staff"

        const filter = {
            status: "active",
        };

        // Optional filter
        if (technicianType) {
            filter.technicianType = technicianType;
        }

        const employees = await Employee.find(filter)
            .select("-password") // 🔒 exclude password
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: employees.length,
            data: employees,
        });

    } catch (error) {
        console.error("getAllActiveEmployees error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch active employees",
        });
    }
});

export default { add, getById, getAll, getAllEmployees, updateById, deleteById, getUnassignedTools, assignedToolByTechnicianId, getAllOfficeStaff, createTripByTechnicianId, updateTripByTechnicianIdAndTripId, getAllTripsByTechnician, addTripExpense, getTripsWithExpensesByTechnician, getTransactionLogs, getTripExpenseByTechnicianTripExpenseId, getTripByTechnicianAndTrip, getAttendanceSummary, getAttendanceStatus, getPaymentDetails, getAdvanceAccountByTechnician, getActiveEngineers, getActiveStaffs, getAllActiveEmployees };