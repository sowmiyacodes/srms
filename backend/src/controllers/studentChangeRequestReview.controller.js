
const reviewService = require("../services/studentChangeRequestReview.service");

const allowedReviewerRoles = ["faculty", "hod", "admin"];

function checkReviewer(req, res) {
    if (
        !allowedReviewerRoles.includes(req.user?.role) ||
        !req.user?.userId
    ) {
        res.status(403).json({
            success: false,
            message: "You are not authorized to review student requests",
        });

        return false;
    }

    return true;
}

async function getChangeRequests(req, res, next) {
    try {
        if (!checkReviewer(req, res)) return;

        const status = req.query.status
            ? req.query.status.toUpperCase()
            : undefined;

        const requests = await reviewService.getChangeRequests(status);

        return res.status(200).json({
            success: true,
            count: requests.length,
            data: requests,
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
            });
        }

        next(error);
    }
}

async function reviewChangeRequest(req, res, next) {
    try {
        if (!checkReviewer(req, res)) return;

        const requestId = Number(req.params.requestId);

        if (!Number.isSafeInteger(requestId) || requestId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID",
            });
        }

        const { decision, reviewerRemarks } = req.body;

        if (
            reviewerRemarks !== undefined &&
            reviewerRemarks !== null &&
            typeof reviewerRemarks !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Reviewer remarks must be text",
            });
        }

        const updatedRequest =
            await reviewService.reviewChangeRequest({
                requestId,
                decision: typeof decision === "string"
                    ? decision.toUpperCase()
                    : decision,
                reviewerRemarks,
                reviewerUserId: req.user.userId,
            });

        return res.status(200).json({
            success: true,
            message:
                decision.toUpperCase() === "APPROVED"
                    ? "Change request approved successfully"
                    : "Change request rejected successfully",
            data: updatedRequest,
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
            });
        }

        next(error);
    }
}

module.exports = {
    getChangeRequests,
    reviewChangeRequest,
};
