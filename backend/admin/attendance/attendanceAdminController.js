import { getDb } from '../../core/database/db.js';

/**
 * Retrieve org-wide attendance logs from SQLite attendance table.
 */
export function getAttendance(req, res) {
  const db = getDb();
  const { date, employeeId, status } = req.query;

  let sql = `
    SELECT a.id, a.employee_id as employeeId, a.date, a.check_in as checkIn, 
           a.check_out as checkOut, a.status, a.remarks, 
           (ep.first_name || ' ' || ep.last_name) as name 
    FROM attendance a
    JOIN users u ON a.user_id = u.id
    LEFT JOIN employee_profiles ep ON u.id = ep.user_id
  `;
  const params = [];
  const filters = [];

  if (date) {
    filters.push("a.date = ?");
    params.push(date);
  }
  
  if (employeeId) {
    filters.push("a.employee_id = ?");
    params.push(employeeId);
  }

  if (status) {
    filters.push("a.status = ?");
    params.push(status.toUpperCase());
  }

  if (filters.length > 0) {
    sql += " WHERE " + filters.join(" AND ");
  }

  try {
    const rows = db.prepare(sql).all(...params);
    
    // Format status uppercase to capitalization for frontend display
    const formatted = rows.map(r => ({
      id: r.id,
      employeeId: r.employeeId,
      name: r.name || 'Anonymous',
      date: r.date,
      checkIn: r.checkIn,
      checkOut: r.checkOut,
      status: r.status.charAt(0) + r.status.slice(1).toLowerCase(), // PRESENT -> Present
      remarks: r.remarks
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error retrieving attendance records' });
  }
}
