
const changeRequestService = require("../services/studentChangeRequest.service");

const allowedFields = ["name", "mobileno", "emailid"];

async function submitChangeRequest(req, res, next) {
    try {
        if (req.user.role !== "student" || !req.user.studentId) {
            return res.status(403).json({
                success: false,
                message: "Student access only",
            });
        }

        const { fieldName, requestedValue, reason } = req.body;

        if (!fieldName || !requestedValue || !reason) {
            return res.status(400).json({
                success: false,
                message: "Field, requested value and reason are required",
            });
        }

        if (!allowedFields.includes(fieldName)) {
            return res.status(400).json({
                success: false,
                message: "This field cannot be edited",
            });
        }

        if (
            typeof requestedValue !== "string" ||
            typeof reason !== "string" ||
            !requestedValue.trim() ||
            !reason.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Requested value and reason must be valid text",
            });
        }

        const request = await changeRequestService.submitChangeRequest(
            req.user.studentId,
            { fieldName, requestedValue, reason }
        );

        return res.status(201).json({
            success: true,
            message: "Change request submitted successfully",
            data: request,
        });
    } catch (error) {
        if (
            error.message.includes("already exists") ||
            error.message.includes("same as") ||
            error.message.includes("not found") ||
            error.message.includes("cannot be edited")
        ) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        next(error);
    }
}

async function getMyChangeRequests(req, res, next) {
    try {
        if (req.user.role !== "student" || !req.user.studentId) {
            return res.status(403).json({
                success: false,
                message: "Student access only",
            });
        }

        const requests = await changeRequestService.getMyChangeRequests(
            req.user.studentId
        );

        return res.status(200).json({
            success: true,
            data: requests,
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    submitChangeRequest,
    getMyChangeRequests,
};
