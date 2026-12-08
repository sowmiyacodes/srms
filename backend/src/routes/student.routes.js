const express = require("express");

const router = express.Router();

const authenticate = require("../middlewares/auth.middleware");

const studentController = require("../controllers/student.controller");

const changeRequestController =
    require("../controllers/studentChangeRequest.controller");

const reviewController =
    require("../controllers/studentChangeRequestReview.controller");
router.get(
    "/me",
    authenticate,
    studentController.getMyProfile
);

router.get(
    "/me/academics",
    authenticate,
    studentController.getMyAcademics
);

router.post(
    "/me/change-requests",
    authenticate,
    changeRequestController.submitChangeRequest
);

router.get(
    "/me/change-requests",
    authenticate,
    changeRequestController.getMyChangeRequests
);

// Staff: View student change requests
router.get(
    "/change-requests",
    authenticate,
    reviewController.getChangeRequests
);

// Staff: Approve or reject a request
router.patch(
    "/change-requests/:requestId/review",
    authenticate,
    reviewController.reviewChangeRequest
);
router.get(
    "/",
    authenticate,
    studentController.getStudents
);

module.exports = router;