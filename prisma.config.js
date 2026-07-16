import { defineConfig } from "@prisma/config";
export default defineConfig({
    schema: "prisma/schema.prisma",
    datasource: {
        url: "postgresql://postgres:threads@localhost:5432/threads?schema=public"
    }
});
//# sourceMappingURL=prisma.config.js.map