
require("dotenv").config();

const bcrypt = require("bcrypt");
const db = require("../src/config/db");

const INITIAL_PASSWORD = "123456";

async function provisionStudentAccounts() {
    const trx = await db.transaction();

    try {
        console.log("\n=== STUDENT ACCOUNT PROVISIONING ===\n");

        // Fetch all active students
        const students = await trx("student")
            .select(
                "studentid",
                "name",
                "emailid",
                "regno"
            )
            .where("status", true)
            .orderBy("studentid");

        console.log("Active students found:", students.length);

        // Fetch existing accounts
        const existingUsers = await trx("users")
            .select("student_id", "email");

        const existingStudentIds = new Set(
            existingUsers
                .filter(user => user.student_id !== null)
                .map(user => Number(user.student_id))
        );

        const existingEmails = new Set(
            existingUsers
                .filter(user => user.email)
                .map(user => user.email.trim().toLowerCase())
        );

        const newStudents = [];

        for (const student of students) {
            if (
                !student.name ||
                !student.emailid ||
                !student.regno
            ) {
                throw new Error(
                    `Student ${student.studentid} has missing required data.`
                );
            }

            if (existingStudentIds.has(Number(student.studentid))) {
                continue;
            }

            const normalizedEmail = student.emailid.trim().toLowerCase();

            if (existingEmails.has(normalizedEmail)) {
                throw new Error(
                    `Email conflict found for student ID ${student.studentid}.`
                );
            }

            newStudents.push(student);
            existingEmails.add(normalizedEmail);
        }

        console.log("New accounts to create:", newStudents.length);

        if (newStudents.length === 0) {
            console.log("No new student accounts required.");
            await trx.commit();
            return;
        }

        // Generate an individual bcrypt hash for each account
        const userRows = [];

        for (const student of newStudents) {
            const hashedPassword = await bcrypt.hash(
                INITIAL_PASSWORD,
                10
            );

            userRows.push({
                full_name: student.name.trim(),
                email: student.emailid.trim(),
                password: hashedPassword,
                role: "student",
                student_id: student.studentid,
                account_status: "active"
            });
        }

        // Insert all student accounts in one transaction
        await trx("users").insert(userRows);

        await trx.commit();

        console.log("\n=== PROVISIONING SUCCESSFUL ===");
        console.log("Accounts created:", userRows.length);
        console.log("Role assigned: student");
        console.log("Account status: active");
        console.log("Initial password: 123456 (bcrypt hashed)");
        console.log("\nAll changes committed successfully.");

    } catch (error) {
        await trx.rollback();

        console.error("\nProvisioning failed:");
        console.error(error.message);
        console.error("All database changes have been rolled back.");

        process.exitCode = 1;
    } finally {
        await db.destroy();
    }
}

provisionStudentAccounts();
