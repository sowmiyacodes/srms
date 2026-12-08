
const db = require("../../config/db");

const editableFields = {
    name: "name",
    mobileno: "mobileno",
    emailid: "emailid",
};

async function getCurrentFieldValue(studentId, fieldName) {
    const column = editableFields[fieldName];

    if (!column) {
        throw new Error("This field cannot be edited");
    }

    const student = await db("student")
        .select(column)
        .where("studentid", studentId)
        .first();

    if (!student) {
        return null;
    }

    return student[column];
}

async function createChangeRequest(data) {
    const [request] = await db("student_change_request")
        .insert({
            student_id: data.studentId,
            request_type: "PROFILE",
            field_name: data.fieldName,
            current_value: { value: data.currentValue },
            requested_value: { value: data.requestedValue },
            reason: data.reason,
            status: "PENDING",
        })
        .returning("*");

    return request;
}

async function getStudentChangeRequests(studentId) {
    return db("student_change_request")
        .select(
            "request_id",
            "request_type",
            "field_name",
            "current_value",
            "requested_value",
            "reason",
            "status",
            "reviewer_remarks",
            "created_at",
            "reviewed_at"
        )
        .where("student_id", studentId)
        .orderBy("created_at", "desc");
}

async function hasPendingRequest(studentId, fieldName) {
    return db("student_change_request")
        .where({
            student_id: studentId,
            field_name: fieldName,
            status: "PENDING",
        })
        .first();
}

module.exports = {
    getCurrentFieldValue,
    createChangeRequest,
    getStudentChangeRequests,
    hasPendingRequest,
};
