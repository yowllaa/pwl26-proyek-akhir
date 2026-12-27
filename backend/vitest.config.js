import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['tests/**/*.test.js'],
        fileParallelism: false, // file test memakai database yang sama, jadi dijalankan bergantian
    },
});
