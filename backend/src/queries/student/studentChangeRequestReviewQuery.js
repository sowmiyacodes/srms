
const db = require("../../config/db");

const editableColumns = {
    name: "name",
    mobileno: "mobileno",
    emailid: "emailid",
};

async function getChangeRequests(status) {
    const query = db("student_change_request as cr")
        .join("student as s", "cr.student_id", "s.studentid")
        .select(
            "cr.request_id",
            "cr.student_id",
            "cr.request_type",
            "cr.field_name",
            "cr.current_value",
            "cr.requested_value",
            "cr.reason",
            "cr.status",
            "cr.reviewer_remarks",
            "cr.created_at",
            "cr.reviewed_at",
            "cr.reviewed_by",
            "s.name as student_name",
            "s.regno"
        )
        .orderBy("cr.created_at", "desc");

    if (status) {
        query.where("cr.status", status);
    }

    return query;
}

async function reviewChangeRequest({
    requestId,
    decision,
    reviewerRemarks,
    reviewerUserId,
}) {
    return db.transaction(async (trx) => {
        // Lock the request so two staff members cannot review it simultaneously.
        const request = await trx("student_change_request")
            .where("request_id", requestId)
            .forUpdate()
            .first();

        if (!request) {
            const error = new Error("Change request not found");
            error.statusCode = 404;
            throw error;
        }

        if (request.status !== "PENDING") {
            const error = new Error(
                "This request has already been reviewed"
            );
            error.statusCode = 409;
            throw error;
        }

        
if (decision === "APPROVED") {
    const column = editableColumns[request.field_name];

    if (!column) {
        const error = new Error(
            "This request contains an unsupported field"
        );
        error.statusCode = 400;
        throw error;
    }

    const newValue = request.requested_value?.value;

    if (
        typeof newValue !== "string" ||
        !newValue.trim()
    ) {
        const error = new Error(
            "The requested value is invalid"
        );
        error.statusCode = 400;
        throw error;
    }

    const cleanValue = newValue.trim();

    // Update the actual student record.
    const updatedRows = await trx("student")
        .where("studentid", request.student_id)
        .update({
            [column]: cleanValue,
        });

    if (updatedRows !== 1) {
        throw new Error(
            "Unable to update the student profile"
        );
    }

    // Synchronize users.full_name when the student's name changes.
    if (request.field_name === "name") {
        await trx("users")
            .where("student_id", request.student_id)
            .update({
                full_name: cleanValue,
            });
    }

    // Record the approved change in the audit table.
    await trx("student_change_audit").insert({
        request_id: request.request_id,
        student_id: request.student_id,
        field_name: request.field_name,
        old_value: request.current_value,
        new_value: request.requested_value,
        changed_by: reviewerUserId,
        changed_at: trx.fn.now(),
    });
}


        // Update the request after the decision.
        const [updatedRequest] = await trx("student_change_request")
            .where("request_id", requestId)
            .update({
                status: decision,
                reviewed_by: reviewerUserId,
                reviewer_remarks: reviewerRemarks || null,
                reviewed_at: trx.fn.now(),
            })
            .returning("*");

        return updatedRequest;
    });
}

module.exports = {
    getChangeRequests,
    reviewChangeRequest,
};
