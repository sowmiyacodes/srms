const studentService = require("../services/student.service");

/**
 * GET /students
 *
 * Student Listing Screen
 */
async function getStudents(req, res, next) {

    try {

        const result = await studentService.getStudents(

            req.query,

            req.user

        );

        return res.status(200).json(result);

    }

    catch (error) {

        next(error);

    }

}

async function getMyProfile(req, res, next) {
    try {

        console.log("Authenticated user:", req.user);

        if (req.user.role !== "student" || !req.user.studentId) {
            return res.status(403).json({
                success: false,
                message: "Student access only"
            });
        }

        const profile = await studentService.getMyProfile(
            req.user.studentId
        );

        return res.status(200).json({
            success: true,
            data: profile
        });

    } catch (error) {
        next(error);
    }
}



async function getMyAcademics(req, res, next) {
    try {
        const studentId = req.user?.studentId;

        if (req.user?.role !== "student" || !studentId) {
            return res.status(403).json({
                success: false,
                message: "Student access only"
            });
        }

        const {
            academicProfile,
            attempts
        } = await studentService.getMyAcademicData(studentId);

        // Normalize pass/fail status.
        const isPassed = (attempt) => {
            if (attempt.grade_is_pass !== null &&
                attempt.grade_is_pass !== undefined) {
                return attempt.grade_is_pass === true;
            }

            const status = String(attempt.result_status || "")
                .trim()
                .toUpperCase();

            if (["PASS", "PASSED", "P"].includes(status)) return true;
            if (["FAIL", "FAILED", "F", "RA"].includes(status)) return false;

            return null;
        };

        // Keep the latest attempt for each course.
        const latestAttemptByCourse = new Map();

        for (const attempt of attempts) {
            if (!latestAttemptByCourse.has(String(attempt.course_id))) {
                latestAttemptByCourse.set(
                    String(attempt.course_id),
                    attempt
                );
            }
        }

        const latestAttempts = [...latestAttemptByCourse.values()];

        const passedCourses = latestAttempts.filter(
            attempt => isPassed(attempt) === true
        );

        const failedCourses = latestAttempts.filter(
            attempt => isPassed(attempt) === false
        );

        // Credit-weighted CGPA.
        const cgpaCredits = passedCourses.reduce(
            (sum, attempt) => sum + Number(attempt.credits || 0),
            0
        );

        const cgpaPoints = passedCourses.reduce(
            (sum, attempt) =>
                sum +
                Number(attempt.credits || 0) *
                Number(attempt.grade_point || 0),
            0
        );

        const cgpa = cgpaCredits > 0
            ? Number((cgpaPoints / cgpaCredits).toFixed(2))
            : null;

        // Count courses that had an earlier failure and are now passed.
        const clearedArrears = passedCourses.filter(course =>
            attempts.some(previous =>
                String(previous.course_id) === String(course.course_id) &&
                Number(previous.attempt_number) < Number(course.attempt_number) &&
                isPassed(previous) === false
            )
        ).length;

        // Identify the latest term represented in the academic records.
        const termOrder = (a, b) => {
            const dateA = a.start_date
                ? new Date(a.start_date).getTime()
                : 0;
            const dateB = b.start_date
                ? new Date(b.start_date).getTime()
                : 0;

            return dateB - dateA ||
                String(b.academic_year).localeCompare(String(a.academic_year)) ||
                Number(b.semester_no) - Number(a.semester_no) ||
                Number(b.term_id) - Number(a.term_id);
        };

        const terms = [
            ...new Map(
                latestAttempts.map(attempt => [
                    String(attempt.term_id),
                    attempt
                ])
            ).values()
        ].sort(termOrder);

        const latestTerm = terms[0] || null;

        const latestSemesterCourses = latestTerm
            ? latestAttempts.filter(
                attempt =>
                    String(attempt.term_id) === String(latestTerm.term_id) &&
                    isPassed(attempt) === true
            )
            : [];

        const semesterCredits = latestSemesterCourses.reduce(
            (sum, attempt) => sum + Number(attempt.credits || 0),
            0
        );

        const semesterPoints = latestSemesterCourses.reduce(
            (sum, attempt) =>
                sum +
                Number(attempt.credits || 0) *
                Number(attempt.grade_point || 0),
            0
        );

        const latestSemesterGpa = semesterCredits > 0
            ? Number((semesterPoints / semesterCredits).toFixed(2))
            : null;

        // Group all attempts by academic term for semester-wise display.
        const semesterMap = new Map();

        for (const attempt of attempts) {
            const key = String(attempt.term_id);

            if (!semesterMap.has(key)) {
                semesterMap.set(key, {
                    termId: attempt.term_id,
                    academicYear: attempt.academic_year,
                    semesterNo: attempt.semester_no,
                    examSession: attempt.exam_session,
                    sessionLabel: attempt.session_label,
                    startDate: attempt.start_date,
                    courses: []
                });
            }

            semesterMap.get(key).courses.push({
                courseId: attempt.course_id,
                courseCode: attempt.course_code,
                courseName: attempt.course_name,
                credits: Number(attempt.credits),
                marks: attempt.total_marks === null
                    ? null
                    : Number(attempt.total_marks),
                grade: attempt.grade_code,
                gradePoint: attempt.grade_point === null
                    ? null
                    : Number(attempt.grade_point),
                attemptNumber: Number(attempt.attempt_number),
                resultStatus: attempt.result_status,
                isPassed: isPassed(attempt)
            });
        }

        const semesters = [...semesterMap.values()].sort((a, b) => {
            const dateA = a.startDate ? new Date(a.startDate).getTime() : 0;
            const dateB = b.startDate ? new Date(b.startDate).getTime() : 0;

            return dateB - dateA ||
                Number(b.semesterNo) - Number(a.semesterNo);
        });

        // Arrear details: latest failed attempts are current arrears.
        // const arrears = latestAttempts
        //     .filter(attempt => isPassed(attempt) === false)
        //     .map(attempt => ({
        //         courseId: attempt.course_id,
        //         courseCode: attempt.course_code,
        //         courseName: attempt.course_name,
        //         credits: Number(attempt.credits),
        //         originalSemester: attempt.semester_no,
        //         academicYear: attempt.academic_year,
        //         attemptNumber: Number(attempt.attempt_number),
        //         status: "Current"
        //     }));

        const arrears = latestAttempts
    .filter(attempt => {
        const previouslyFailed = attempts.some(previous =>
            String(previous.course_id) === String(attempt.course_id) &&
            Number(previous.attempt_number) < Number(attempt.attempt_number) &&
            isPassed(previous) === false
        );

        return isPassed(attempt) === false ||
            (isPassed(attempt) === true && previouslyFailed);
    })
    .map(attempt => {
        const previouslyFailed = attempts.some(previous =>
            String(previous.course_id) === String(attempt.course_id) &&
            Number(previous.attempt_number) < Number(attempt.attempt_number) &&
            isPassed(previous) === false
        );

        return {
            courseId: attempt.course_id,
            courseCode: attempt.course_code,
            courseName: attempt.course_name,
            credits: Number(attempt.credits),
            originalSemester: attempt.course_semester_no,
            academicYear: attempt.academic_year,
            attemptNumber: Number(attempt.attempt_number),
            status: isPassed(attempt) === false
                ? "Current"
                : previouslyFailed
                    ? "Cleared"
                    : null
        };
    })
    .filter(arrear => arrear.status !== null);

        const summary = {
            cgpa,
            currentArrears: failedCourses.length,
            clearedArrears,
            completedCourses: passedCourses.length,
            latestSemesterGpa,
            overallStatus: attempts.length === 0
                ? "No academic records"
                : failedCourses.length > 0
                    ? "Arrears pending"
                    : "No current arrears"
        };

        return res.status(200).json({
            success: true,
            data: {
                academicProfile,
                summary,
                latestSemester: latestTerm
                    ? {
                        academicYear: latestTerm.academic_year,
                        semesterNo: latestTerm.semester_no,
                        sessionLabel: latestTerm.session_label,
                        gpa: latestSemesterGpa
                    }
                    : null,
                semesters,
                arrears
            }
        });

    } catch (error) {
        next(error);
    }
}


module.exports = {
    getStudents,
    getMyProfile,
    getMyAcademics
};