
const db = require("../../config/db");

async function getStudentProfile(studentId) {
    return db("student as s")
        .leftJoin("branch as b", "s.branchid", "b.branchid")
        .leftJoin(
            "student_academic_profile as sap",
            "s.studentid",
            "sap.student_id"
        )
        .select(
            "s.studentid",
            "s.regno",
            "s.name",
            "s.gender",
            "s.dob",
            "s.mobileno",
            "s.emailid",
            "s.dateofjoining",
            "s.photopath",
            "s.bloodgroup",
            "s.ishosteller",
            "s.nationality",

            "b.branchid",
            "b.branchname",
            "b.degree",

            "sap.batch",
            "sap.current_year",
            "sap.current_semester",
            "sap.section"
        )
        .select(
            db("student_parent as sp")
                .join(
                    "parent_guardian as pg",
                    "sp.parentid",
                    "pg.parentid"
                )
                .select("pg.parentname")
                .whereRaw("sp.studentid = s.studentid")
                .where("sp.relationship", "Father")
                .orderBy("sp.parentid")
                .limit(1)
                .as("fatherName"),

            db("student_parent as sp")
                .join(
                    "parent_guardian as pg",
                    "sp.parentid",
                    "pg.parentid"
                )
                .select("pg.mobileno")
                .whereRaw("sp.studentid = s.studentid")
                .where("sp.relationship", "Father")
                .orderBy("sp.parentid")
                .limit(1)
                .as("fatherMobile")
        )
        .where("s.studentid", studentId)
        .first();
}

module.exports = {
    getStudentProfile
};
