import { getDbPool } from '../../utils/db';

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    
    // 입력값 검증
    if (!body.userid || !body.writer || !body.title || !body.content) {
      return {
        success: false,
        error: '모든 필드를 입력해주세요.'
      };
    }
    
    const pool = getDbPool();
    
    // 게시물 등록
    const [result] = await pool.query(
      'INSERT INTO tbl_board (userid, writer, title, content) VALUES (?, ?, ?, ?)',
      [body.userid, body.writer, body.title, body.content]
    );
    
    return {
      success: true,
      message: '게시물이 등록되었습니다.',
      insertId: result.insertId
    };
  } catch (error) {
    console.error('Database error:', error);
    return {
      success: false,
      error: error.message
    };
  }
});