[![Review Assignment Due Date](https://classroom.g### c. Unique Features (What's special about this app?) 

**Điểm đặc biệt:**
- **Giao diện Việt hóa hoàn toàn**: Thiết kế phù hợp với sinh viên Việt Nam
- **4 góc nhìn khác nhau**: Cùng dữ liệu được hiển thị qua 4 interface khác nhau
- **Pomodoro Timer tích hợp**: Công cụ tập trung với âm thanh thông báo
- **Analytics thông minh**: Thống kê năng suất theo tuần, tháng với biểu đồ trực quan
- **Dark Mode**: Giao diện tối bảo vệ mắt khi học ban đêm
- **Responsive Design**: Hoạt động mượt mà trên mọi thiết bị
- **Automatic Data Seeding**: Tự động tạo dữ liệu mẫu phong phúub.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/YHSq4TPZ)
# To-Do App – Preliminary Assignment Submission
⚠️ Please complete **all sections marked with the ✍️ icon** — these are required for your submission.

👀 Please Check ASSIGNMENT.md file in this repository for assignment requirements.

## 🚀 Project Setup & Usage
**How to install and run your project:**  
- `npm install`  
- `npm run dev`

## 🔗 Deployed Web URL or APK file
Ứng dụng chạy local tại: `http://localhost:5173`


## 🎥 Demo Video
**Demo video link (≤ 2 minutes):**  
📌 **Video Upload Guideline:** when uploading your demo video to YouTube, please set the visibility to **Unlisted**.  
- “Unlisted” videos can only be viewed by users who have the link.  
- The video will not appear in search results or on your channel.  
- Share the link in your README so mentors can access it.  

✍️ Demo video sẽ được tạo để trình bày các tính năng chính của ứng dụng quản lý thời gian sinh viên


## 💻 Project Introduction

### a. Overview

**Ứng dụng Quản lý Thời gian Sinh viên** là một giải pháp toàn diện giúp sinh viên tổ chức và theo dõi các hoạt động học tập một cách hiệu quả. Ứng dụng cung cấp giao diện trực quan với nhiều chế độ xem khác nhau, từ bảng điều khiển tổng quan đến lịch học chi tiết, từ thống kê năng suất đến công cụ tập trung Pomodoro.

### b. Key Features & Function Manual

**Tính năng chính:**
- **CRUD Operations**: Tạo, đọc, cập nhật và xóa nhiệm vụ, phiên học và lịch trình
- **4 Chế độ xem**: 
  - 📊 **Dashboard**: Xem tổng quan nhiệm vụ với bộ lọc và sắp xếp
  - 📅 **Calendar**: Lịch tháng hiển thị nhiệm vụ và deadline
  - 📈 **Analytics**: Thống kê năng suất và biểu đồ tiến độ
  - 🎯 **Focus**: Công cụ Pomodoro với âm thanh thông báo
- **Lưu trữ bền vững**: Dữ liệu được lưu tự động vào localStorage
- **Xử lý thời gian**: Hỗ trợ múi giờ Việt Nam, deadline tracking
- **Dữ liệu mẫu**: Hơn 20 nhiệm vụ mẫu cho sinh viên

**Hướng dẫn sử dụng:**
1. Nhấp "Thêm nhiệm vụ" để tạo nhiệm vụ mới
2. Chuyển đổi giữa các tab để xem dữ liệu theo nhiều cách
3. Sử dụng bộ lọc trong Dashboard để tìm nhiệm vụ nhanh chóng
4. Dùng Pomodoro Timer trong tab Focus để tập trung học tập

### c. Unique Features (What’s special about this app?) 

✍️ [Write your content here]

### d. Technology Stack and Implementation Methods

**Frontend:**
- **React 19.1.1**: Component-based UI với hooks hiện đại
- **TypeScript**: Type safety và IntelliSense hỗ trợ phát triển
- **Vite 7.1.2**: Build tool nhanh với HMR

**State Management:**
- **React Context API**: Quản lý state toàn cục
- **useReducer**: Pattern quản lý state phức tạp
- **localStorage**: Persistence layer cho dữ liệu

**Styling:**
- **CSS Grid & Flexbox**: Layout responsive
- **CSS Custom Properties**: Theme system với dark mode
- **Mobile-first Design**: Responsive từ 320px đến 1200px+

### e. Service Architecture & Database structure (when used)

**Client-side Architecture:**
```
src/
├── components/
│   ├── views/          # 4 main views (Dashboard, Calendar, Analytics, Focus)
│   └── modals/         # CRUD forms (Task, StudySession)
├── contexts/           # Global state management (DataContext)
├── types/             # TypeScript definitions
└── utils/             # Helper functions (date, formatting)
```

**Data Structure:**
- **Tasks**: id, title, description, category, priority, deadline, status
- **StudySession**: id, subject, duration, breaks, productivity rating
- **Schedule**: id, title, start/end time, type, recurrence
- **StudentProfile**: name, semester, major, goals

**Storage:**
- localStorage với JSON serialization
- Automatic sync giữa memory và persistent storage

## 🧠 Reflection

### a. If you had more time, what would you expand?

**Tính năng mở rộng:**
- **Sync đám mây**: Đồng bộ dữ liệu giữa các thiết bị qua Firebase/Supabase
- **Collaboration**: Chia sẻ nhiệm vụ nhóm, study groups
- **Smart Notifications**: Thông báo thông minh dựa trên deadline và habits
- **Time Tracking**: Theo dõi thời gian thực tế vs ước tính
- **Goal Setting**: Hệ thống mục tiêu dài hạn với milestone tracking
- **Calendar Integration**: Đồng bộ với Google Calendar, Outlook
- **Offline PWA**: Progressive Web App với offline capabilities


### b. If you integrate AI APIs more for your app, what would you do?

**Tích hợp AI:**
- **Smart Task Prioritization**: AI phân tích deadline, độ khó để gợi ý priority
- **Study Schedule Optimization**: AI tối ưu lịch học dựa trên performance patterns
- **Content Summarization**: Tóm tắt tài liệu học tập với OpenAI GPT
- **Productivity Insights**: AI phân tích habits và đưa ra recommendations
- **Voice Commands**: Tạo task, set timer bằng giọng nói với Speech-to-Text
- **Smart Reminders**: AI học habits để gửi notification đúng thời điểm
- **Auto-categorization**: Tự động phân loại nhiệm vụ dựa trên nội dung


## ✅ Checklist
- [x] Code runs without errors  
- [x] All required features implemented (add/edit/delete/complete tasks)  
- [x] All ✍️ sections are filled  
- [x] CRUD operations for tasks, study sessions, schedule
- [x] Multiple views (Dashboard, Calendar, Analytics, Focus)  
- [x] Persistent storage with localStorage
- [x] Time/date handling with Vietnamese timezone
- [x] 20+ sample items with seed data functionality  
