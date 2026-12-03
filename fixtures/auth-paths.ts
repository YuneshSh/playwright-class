import path from 'path';

// Kept in a separate file because spec files should not import other test files.
export const USER_STATE = path.join(__dirname, '../playwright/.auth/user.json');
export const ADMIN_STATE = path.join(__dirname, '../playwright/.auth/admin.json');
