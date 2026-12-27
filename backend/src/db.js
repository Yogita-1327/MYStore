import mysql from 'mysql2/promise';
import { dbOptions } from './config.js';

// A pool reuses connections instead of opening a new one for every request
export const db = mysql.createPool({ ...dbOptions, connectionLimit: 10, decimalNumbers: true });
