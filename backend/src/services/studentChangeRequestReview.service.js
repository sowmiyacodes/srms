
const reviewQuery = require("../queries/student/studentChangeRequestReviewQuery");

const allowedStatuses = ["PENDING", "APPROVED", "REJECTED"];

async function getChangeRequests(status) {
    if (status && !allowedStatuses.includes(status)) {
        const error = new Error("Invalid request status");
        error.statusCode = 400;
        throw error;
    }

    return reviewQuery.getChangeRequests(status);
}

async function reviewChangeRequest(data) {
    const { decision, reviewerRemarks } = data;

    if (!["APPROVED", "REJECTED"].includes(decision)) {
        const error = new Error(
            "Decision must be APPROVED or REJECTED"
        );
        error.statusCode = 400;
        throw error;
    }

    if (
        decision === "REJECTED" &&
        (!reviewerRemarks || !reviewerRemarks.trim())
    ) {
        const error = new Error(
            "Remarks are required when rejecting a request"
        );
        error.statusCode = 400;
        throw error;
    }

    return reviewQuery.reviewChangeRequest({
        ...data,
        reviewerRemarks: reviewerRemarks?.trim() || null,
    });
}

module.exports = {
    getChangeRequests,
    reviewChangeRequest,
};
