/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Be Vietnam Pro', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
                display: ['Outfit', 'Be Vietnam Pro', 'Inter', 'sans-serif'],
            },
        },
    },
    plugins: [],
};
