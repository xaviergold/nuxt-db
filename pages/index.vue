<template>
  <div class="container">
    <h1>게시판 목록</h1>
    
    <div v-if="pending" class="loading">
      데이터를 불러오는 중...
    </div>
    
    <div v-else-if="error" class="error">
      오류가 발생했습니다: {{ error.message }}
    </div>
    
    <div v-else-if="data && data.success">
      <div class="board-info">
        전체 게시글: {{ data.pagination.totalCount }}개 
        ({{ data.pagination.currentPage }} / {{ data.pagination.totalPages }} 페이지)
      </div>
      
      <table class="board-table">
        <thead>
          <tr>
            <th>번호</th>
            <th>작성자 ID</th>
            <th>작성자</th>
            <th>제목</th>
            <th>등록일</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="board in data.data" :key="board.bno">
            <td>{{ board.bno }}</td>
            <td>{{ board.userid }}</td>
            <td>{{ board.writer }}</td>
            <td>{{ board.title }}</td>
            <td>{{ formatDate(board.regDate) }}</td>
          </tr>
        </tbody>
      </table>
      
      <div v-if="data.data.length === 0" class="no-data">
        등록된 게시글이 없습니다.
      </div>
      
      <!-- 페이지네이션 UI -->
      <div v-if="data.pagination.totalPages > 1" class="pagination">
        <button 
          @click="goToPage(1)" 
          :disabled="currentPage === 1"
          class="page-btn"
        >
          처음
        </button>
        
        <button 
          @click="goToPage(currentPage - 1)" 
          :disabled="currentPage === 1"
          class="page-btn"
        >
          이전
        </button>
        
        <button
          v-for="pageNum in visiblePages"
          :key="pageNum"
          @click="goToPage(pageNum)"
          :class="['page-btn', { active: pageNum === currentPage }]"
        >
          {{ pageNum }}
        </button>
        
        <button 
          @click="goToPage(currentPage + 1)" 
          :disabled="currentPage === data.pagination.totalPages"
          class="page-btn"
        >
          다음
        </button>
        
        <button 
          @click="goToPage(data.pagination.totalPages)" 
          :disabled="currentPage === data.pagination.totalPages"
          class="page-btn"
        >
          마지막
        </button>
      </div>
      <!-- 게시물 등록  -->
      <div class="write-btn-container">
       <button @click="goToWrite" class="write-btn">게시물 작성</button>
      </div>
    </div>
  </div>
</template>

<script setup>
const route = useRoute();
const router = useRouter();

// 현재 페이지 번호 (URL 쿼리 파라미터에서 가져오기)
const currentPage = computed(() => {
  return parseInt(route.query.page) || 1;
});

// API 호출
const { data, pending, error, refresh } = await useFetch('/api/boards', {
  query: {
    page: currentPage,
    limit: 10
  },
  watch: [currentPage]
});

// 페이지 이동 함수
const goToPage = (page) => {
  router.push({ query: { page } });
};

// 표시할 페이지 번호 계산 (현재 페이지 기준 앞뒤 2개씩)
const visiblePages = computed(() => {
  if (!data.value || !data.value.pagination) return [];
  
  const totalPages = data.value.pagination.totalPages;
  const current = currentPage.value;
  const pages = [];
  
  let startPage = Math.max(1, current - 2);
  let endPage = Math.min(totalPages, current + 2);
  
  // 시작 페이지가 1에 가까우면 끝 페이지를 늘림
  if (current <= 3) {
    endPage = Math.min(5, totalPages);
  }
  
  // 끝 페이지가 마지막에 가까우면 시작 페이지를 줄임
  if (current >= totalPages - 2) {
    startPage = Math.max(1, totalPages - 4);
  }
  
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }
  
  return pages;
});

// 날짜 포맷 함수
const formatDate = (dateString) => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return `${year}-${month}-${day} ${hours}:${minutes}`;
};

// 게시물 작성 페이지로 이동
const goToWrite = () => {
  router.push('/post');
};

</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

h1 {
  color: #333;
  margin-bottom: 20px;
}

.board-info {
  margin-bottom: 10px;
  padding: 10px;
  background-color: #f5f5f5;
  border-radius: 4px;
  color: #666;
  font-size: 14px;
}

.board-table {
  width: 100%;
  border-collapse: collapse;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.board-table th,
.board-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.board-table th {
  background-color: #4CAF50;
  color: white;
  font-weight: bold;
}

.board-table tbody tr:hover {
  background-color: #f5f5f5;
}

.board-table td:first-child {
  text-align: center;
  width: 80px;
}

.board-table td:nth-child(2) {
  width: 120px;
}

.board-table td:nth-child(3) {
  width: 120px;
}

.board-table td:last-child {
  width: 150px;
  text-align: center;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #666;
  font-size: 18px;
}

.error {
  padding: 20px;
  background-color: #ffebee;
  color: #c62828;
  border-radius: 4px;
  margin: 20px 0;
}

.no-data {
  text-align: center;
  padding: 40px;
  color: #999;
  font-size: 16px;
}

/* 페이지네이션 스타일 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 30px;
  padding: 20px 0;
}

.page-btn {
  padding: 8px 12px;
  border: 1px solid #ddd;
  background-color: white;
  color: #333;
  cursor: pointer;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.3s;
  min-width: 40px;
}

.page-btn:hover:not(:disabled) {
  background-color: #4CAF50;
  color: white;
  border-color: #4CAF50;
}

.page-btn.active {
  background-color: #4CAF50;
  color: white;
  border-color: #4CAF50;
  font-weight: bold;
}

.page-btn:disabled {
  background-color: #f5f5f5;
  color: #ccc;
  cursor: not-allowed;
  border-color: #e0e0e0;
}

.write-btn {
  padding: 10px 20px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  transition: background-color 0.3s;
}

</style>