INSERT INTO person (
    org_id, gender, dept_name, year_of_entry,
    degree, category, current_status,
    date_of_birth, phone, address, created_by
)
VALUES (
    'HOD_CSE',
    'M',
    'CSE', 
    '2023',
    'BTech',
    'GEN',
    'ACTIVE',
    '2005-04-12',
    '+91-9876543210',
    'Hostel-5, IIT Ropar',
    'seed_script'
);

INSERT INTO users (
    login_id,
    password_hashed,
    email,
    first_name,
    last_name,
    role,
    person_id,
    created_by
)
SELECT
    'HOD_CSE',
    '$2b$10$wOTDhB8ECMXlzlg5cnDuR.ojTRpFhUW38IXIkj5NBDjXLTYtJYTpi',
    'HOD_CSE@iitrpr.ac.in',
    'NITIN',
    'Sharma',
    'STAFF',
    p.id,
    'seed_script'
FROM person p
WHERE p.org_id = 'HOD_CSE';

INSERT INTO course_enrollments (
  course_offering_id,
  student_id,
  enrollment_type,
  enrollment_status,
  created_by
)
SELECT
  co.id,
  stu.id,
  'INSAPPROVAL',
  'ACTIVE',
  'seed_script'
FROM course_offerings co
JOIN courses c ON c.id = co.course_id

JOIN users stu ON stu.login_id = '2022MEB1332'
WHERE
  c.code = 'HS104'
  AND co.acad_session = '2023-24'
RETURNING id, uuid;