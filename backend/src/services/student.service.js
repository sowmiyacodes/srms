const { getStudentList } = require("../queries/student/studentListQuery");
const {
    getStudentProfile
} = require("../queries/student/studentDetailQuery");
const {
    getStudentAcademicData
} = require("../queries/student/studentAcademicQuery");

/**
 * Service: Get Student Listing
 *
 * @param {Object} queryParams
 * @param {Object} user
 * @returns {Object}
 */
async function getStudents(queryParams, user) {

    const result = await getStudentList(

        queryParams,

        user

    );

    return result;

}

async function getMyProfile(studentId) {
    const profile = await getStudentProfile(studentId);

    if (!profile) {
        const error = new Error("Student profile not found");
        error.status = 404;
        throw error;
    }

    return profile;
}

async function getMyAcademicData(studentId) {
    if (!studentId) {
        throw new Error("Student ID is required");
    }

    return getStudentAcademicData(studentId);
}

module.exports = {
    getStudents,
    getMyProfile,
    getMyAcademicData
};