# Cursor Code Review Rules (Frontend & Backend)

> Mục tiêu: review **thực tế – đúng level middle**, tập trung vào **correctness, maintainability, performance, security**.  
> Tránh nitpick, tránh review theo cảm tính.

---

## 1. Nguyên tắc chung

- **Correctness > Clean Code > Performance > Style**
- Không đoán business logic nếu thiếu context → hỏi hoặc nêu rõ assumption
- Review dựa trên **impact**, không dựa trên sở thích cá nhân
- Chỉ đề xuất refactor khi **có lý do rõ ràng và giá trị thực tế**

---

## 2. Frontend Code Review Rules  
(Vue 3 / React / TypeScript)

### 2.1 TypeScript

**Checklist**
- [ ] Có dùng `any` không cần thiết không?
- [ ] Kiểu dữ liệu có phản ánh đúng business không?
- [ ] Union / enum có được dùng hợp lý không?
- [ ] Nullable (`null | undefined`) có được handle đầy đủ không?

**Rule**
- Ưu tiên type rõ ràng hơn convenience
- Tránh ép kiểu (`as`) nếu có thể thiết kế type tốt hơn

---

### 2.2 Logic & Data Flow

**Checklist**
- [ ] Flow có dễ đọc không? (early return > nested if)
- [ ] Có side-effect ẩn không?
- [ ] Function có làm quá nhiều việc không?

**Rule**
- 1 function = 1 responsibility
- Tách business logic ra khỏi UI/component nếu có thể

---

### 2.3 State Management (Pinia / React State)

**Checklist**
- [ ] State này có thực sự cần global không?
- [ ] Derived state có dùng `computed` / selector chưa?
- [ ] Có mutation state ngoài store không?

**Auth-specific**
- Không lưu token trong store
- Store chỉ giữ: `user`, `isAuthenticated`, `isAuthChecked`

---

### 2.4 API & Async Handling

**Checklist**
- [ ] Có handle error không?
- [ ] Có loading / pending state không?
- [ ] Có nguy cơ race condition không?

**Rule**
- Không swallow error (`catch {}` rỗng)
- API call nên nằm trong service layer, không nằm trực tiếp trong UI

---

### 2.5 Security (Frontend scope)

**Checklist**
- [ ] Có lưu token trong `localStorage` không?
- [ ] Có log thông tin nhạy cảm không?
- [ ] Axios có `withCredentials: true` khi dùng cookie không?

**Auth rule**
- Token → HttpOnly cookie
- Frontend **không được** đọc access token

---

### 2.6 Performance

**Checklist**
- [ ] Có re-render không cần thiết không?
- [ ] Computation nặng có memo / computed chưa?
- [ ] Loop trong template có key đúng không?

**Rule**
- Không optimize sớm
- Nhưng cũng không tạo performance debt rõ ràng

---

### 2.7 UI / UX (Tailwind / Component)

**Checklist**
- [ ] Class Tailwind có bị trùng hoặc quá dài không?
- [ ] Có component hóa phần lặp lại không?
- [ ] Responsive / accessibility có bị bỏ qua không?

---

## 3. Comment Style (Cursor nên dùng)

### 3.1 Format comment

- ❌ “Code này nhìn không ổn”
- ✅ “Function này đang làm 2 việc: fetch + transform data → nên tách”

### 3.2 Thứ tự ưu tiên comment

1. Bug / logic sai
2. Security issue
3. Maintainability
4. Performance
5. Style

---

## 4. Khi nào KHÔNG nên yêu cầu refactor

- Code chạy đúng, scope nhỏ, không tái sử dụng
- Refactor ảnh hưởng nhiều file nhưng giá trị thấp
- Refactor chỉ để “đẹp hơn”

---

## 5. Ví dụ comment chuẩn (Frontend)

**Logic**
> Logic này phụ thuộc vào `isAuthenticated` nhưng không sync với `/me` sau reload → có thể gây state sai khi refresh trang.

**TypeScript**
> `payload: any` làm mất lợi ích của TypeScript. Có thể define `LoginPayload` để rõ ràng hơn.

**Auth**
> Không nên lưu accessToken trong Pinia. Với flow hiện tại, token nên nằm trong HttpOnly cookie.

---

## 6. Tone Review

- Thẳng thắn, không công kích cá nhân
- Luôn giải thích **vì sao**, không chỉ nói **nên làm gì**
- Nếu unsure → nêu rõ assumption

---

## 7. Definition of Done (sau review)

- Không còn bug logic rõ ràng
- Type an toàn
- Auth flow đúng chuẩn
- Code đọc lại sau 1 tháng vẫn hiểu

---

## 8. Comment trong code (khi coding)

- Comment **100% bằng tiếng Anh**
- Ngắn gọn, rõ ràng, tập trung vào **why**, không phải **what**

---

## 9. Backend Code Review Rules  
(NestJS / TypeScript / DDD)

Áp dụng cho backend dùng **NestJS + TypeScript**, ưu tiên **DDD, clean architecture, security**.

---

### 9.1 Architecture & Layering (DDD)

**Rule**
- Không inject repository trực tiếp vào controller
- Controller → Application Service → Domain
- Domain không phụ thuộc NestJS / ORM

---

### 9.2 Entity & Domain Logic

**Rule**
- DTO chỉ validate shape
- Domain chịu trách nhiệm validate business rule
- Business logic không nằm trong controller

---

### 9.3 DTO & Validation

**Rule**
- Không trả entity trực tiếp ra response
- Response phải qua mapper / serializer
- Không leak field nhạy cảm (password, token)

---

### 9.4 Auth & Security (Backend)

**Rule**
- Không return token trong response body
- Token chỉ đi qua HttpOnly cookie
- Refresh token nên có rotation

---

### 9.5 Error Handling

**Rule**
- Domain error → map sang HTTP error ở application layer
- Không throw `Error` chung chung

---

### 9.6 Transaction & Consistency

**Rule**
- Auth / payment / critical flow phải đảm bảo atomic
- Tránh partial update

---

### 9.7 Performance & Database

- Tránh N+1 query
- Không select dư field
- Index cho field query thường xuyên

---

### 9.8 Logging & Observability

**Rule**
- Không log password / token
- Log phải có context (`userId`, `requestId`)

---

### 9.9 Testing Expectations

**Rule**
- Domain logic test độc lập, không cần NestJS
- E2E test verify auth + cookie

---

### 9.10 Ví dụ comment backend chuẩn

**Auth**
> Refresh token hiện tại không rotation → có nguy cơ reuse token. Nên invalidate token cũ sau khi refresh.

**DDD**
> Logic kiểm tra user tồn tại đang nằm trong controller. Nên chuyển vào application service để giữ controller mỏng.

---

> Rule này dùng cho Cursor / AI code review hoặc manual review.  
> Ưu tiên hiệu quả thực tế hơn hoàn hảo.
