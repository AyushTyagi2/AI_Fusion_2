INSERT INTO course_enrollments (
    course_offering_id,
    student_id,
    enrollment_type,
    enrollment_status,
    created_by
)
SELECT
    co.id,
    u.id,
    'REGULAR',
    'ACTIVE',
    'seed_script'
FROM course_offerings co
JOIN courses c ON c.id = co.course_id
JOIN users u ON u.login_id = '2023CSB1102'
WHERE
    c.code = 'CS301'
    AND co.acad_session = '2023-24'
    AND co.section = 'A';

