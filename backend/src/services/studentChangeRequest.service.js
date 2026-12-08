
const changeRequestQuery = require("../queries/student/studentChangeRequestQuery");

async function submitChangeRequest(studentId, data) {
    const currentValue =
        await changeRequestQuery.getCurrentFieldValue(
            studentId,
            data.fieldName
        );

    if (currentValue === null || currentValue === undefined) {
        throw new Error("Student or field value not found");
    }

    if (String(currentValue).trim() === data.requestedValue.trim()) {
        throw new Error("The requested value is the same as the current value");
    }

    const pendingRequest =
        await changeRequestQuery.hasPendingRequest(
            studentId,
            data.fieldName
        );

    if (pendingRequest) {
        throw new Error(
            "A pending request already exists for this field"
        );
    }

    return changeRequestQuery.createChangeRequest({
        studentId,
        fieldName: data.fieldName,
        currentValue,
        requestedValue: data.requestedValue.trim(),
        reason: data.reason.trim(),
    });
}

async function getMyChangeRequests(studentId) {
    return changeRequestQuery.getStudentChangeRequests(studentId);
}

module.exports = {
    submitChangeRequest,
    getMyChangeRequests,
};
        