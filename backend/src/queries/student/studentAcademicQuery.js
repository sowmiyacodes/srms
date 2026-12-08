
const db = require("../../config/db");

/**
 * Fetches a student's academic profile and all course attempts.
 *
 * The student ID must come from the authenticated JWT.
 */
async function getStudentAcademicData(studentId) {
    // Academic profile
    const academicProfile = await db("student_academic_profile as sap")
        .leftJoin(
            "academic_regulation as ar",
            "sap.regulation_id",
            "ar.regulation_id"
        )
        .select(
            "sap.student_id",
            "sap.regulation_id",
            "sap.batch",
            "sap.current_year",
            "sap.current_semester",
            "sap.section",
            "ar.regulation_name"
        )
        .where("sap.student_id", studentId)
        .first();

    // All attempts, ordered from newest to oldest for each course
    const attempts = await db("student_course_attempt as a")
        .join("course as c", "a.course_id", "c.course_id")
        .join("academic_term as t", "a.term_id", "t.term_id")
        .select(
            "a.attempt_id",
            "a.course_id",
            "a.term_id",
            "a.attempt_number",
            "a.internal_marks",
            "a.external_marks",
            "a.total_marks",
            "a.grade_code",
            "a.grade_point",
            "a.credits",
            "a.result_status",
            "a.created_at",

            "c.course_code",
            "c.course_name",
            "c.semester_no as course_semester_no",
            "c.course_type",

            "t.academic_year",
            "t.semester_no",
            "t.exam_session",
            "t.session_label",
            "t.start_date",
            "t.end_date",

            // Determine pass/fail using the regulation's grade scale.
            db.raw(`
                (
                    SELECT gs.is_pass
                    FROM grade_scale gs
                    WHERE gs.regulation_id = c.regulation_id
                      AND LOWER(TRIM(gs.grade_code)) =
                          LOWER(TRIM(a.grade_code))
                    LIMIT 1
                ) AS grade_is_pass
            `)
        )
        .where("a.student_id", studentId)
        .orderBy("a.course_id", "asc")
        .orderBy("a.attempt_number", "desc")
        .orderBy("a.created_at", "desc")
        .orderBy("a.attempt_id", "desc");

    return {
        academicProfile: academicProfile || null,
        attempts
    };
}

module.exports = {
    getStudentAcademicData
};
