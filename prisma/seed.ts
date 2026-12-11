import prisma from "./db";
import bcrypt from "bcryptjs";

async function main() {
    await prisma.orm.public.User.upsert({
        update: {},
        create: {
            name: "Admin", 
            email: "admin@example.com", 
            role: "ADMIN",
            passwordHash: await bcrypt.hash("ChangeMe123!", 12) 
        },
        conflictOn: { email: "admin@example.com" },
    })
}

main().finally(async () => {
    await prisma.close?.();
    process.exit();
});