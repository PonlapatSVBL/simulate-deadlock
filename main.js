const mysql = require('mysql2/promise');

async function scenario1() {
    const connection = await mysql.createConnection({ host: 'localhost', user: 'root', database: 'test_db' });

    try {
        await connection.beginTransaction();
        console.log("1. [Scenario 1] Transaction Started.");

        // SELECT ข้อมูลออกมา (ในบาง Isolation Level หรือถ้าใช้ FOR UPDATE จะเกิดการ Lock)
        const [rows] = await connection.execute('SELECT * FROM table_a WHERE id = 1');
        console.log("2. [Scenario 1] Selected from Table A:", rows[0]);

        // UPDATE Table B
        await connection.execute('UPDATE table_b SET status = "processing" WHERE id = 1');
        console.log("3. [Scenario 1] Updated Table B.");

        // จำลองการคำนวณเงินเดือนที่ซับซ้อน (20 วินาที)
        console.log("4. [Scenario 1] Delaying for 20 seconds...");
        await new Promise(resolve => setTimeout(resolve, 20000));

        await connection.commit();
        console.log("5. [Scenario 1] Committed.");
    } catch (err) {
        await connection.rollback();
        console.error("Error:", err);
    } finally {
        await connection.end();
    }
}

async function scenario2() {
    const connection = await mysql.createConnection({ host: 'localhost', user: 'root', database: 'test_db' });

    // 1. SELECT โดยไม่มี Transaction
    const [rows] = await connection.execute('SELECT * FROM table_a WHERE id = 1');
    console.log("1. [Scenario 2] Selected from Table A (Outside TX):", rows[0]);

    // 2. จำลองการคำนวณเงินเดือนที่ซับซ้อน (20 วินาที) - ไม่ได้ถือ Transaction ไว้เลย
    console.log("2. [Scenario 2] Delaying for 20 seconds...");
    await new Promise(resolve => setTimeout(resolve, 20000));

    try {
        // 3. เริ่ม Transaction เฉพาะตอนที่จะ Save เท่านั้น
        await connection.beginTransaction();
        console.log("3. [Scenario 2] Transaction Started (Short-lived).");

        await connection.execute('UPDATE table_b SET status = "completed" WHERE id = 1');
        console.log("4. [Scenario 2] Updated Table B.");

        await connection.commit();
        console.log("5. [Scenario 2] Committed.");
    } catch (err) {
        await connection.rollback();
        console.error("Error:", err);
    } finally {
        await connection.end();
    }
}

scenario1();
// scenario2();