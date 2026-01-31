# Authentication Backend - NestJS

Backend service cho hệ thống authentication sử dụng NestJS, TypeScript, MySQL, và Redis.

## 📋 Mục lục

- [Kiến trúc](#kiến-trúc)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Cách hoạt động](#cách-hoạt-động)
- [Cài đặt và chạy dự án](#cài-đặt-và-chạy-dự-án)
- [API Documentation](#api-documentation)
- [Environment Variables](#environment-variables)

## 🏗️ Kiến trúc

Dự án sử dụng **Domain-Driven Design (DDD)** với cấu trúc phân lớp rõ ràng:

```
src/
├── modules/              # Feature modules
│   ├── auth/            # Authentication module
│   │   ├── application/ # Application layer (business logic)
│   │   │   └── auth/
│   │   │       └── auth.service.ts
│   │   ├── controllers/ # Presentation layer (HTTP handlers)
│   │   │   └── auth/
│   │   │       └── auth.controller.ts
│   │   └── auth.module.ts
│   └── user/            # User module
│       ├── application/
│       ├── controllers/
│       └── user.module.ts
├── app.module.ts        # Root module
└── main.ts              # Application entry point
```

### Nguyên tắc kiến trúc

1. **Separation of Concerns**: Mỗi layer có trách nhiệm riêng biệt
   - **Controllers**: Xử lý HTTP requests/responses, validation
   - **Application Services**: Business logic, orchestration
   - **Domain**: Entities và business rules (sẽ được thêm sau)

2. **Module-based**: Mỗi feature được tổ chức thành module độc lập

3. **Dependency Injection**: NestJS DI container quản lý dependencies

## 🛠️ Công nghệ sử dụng

### Core Framework
- **NestJS** (^11.0.1): Progressive Node.js framework
- **TypeScript** (^5.7.3): Type-safe JavaScript
- **Node.js**: Runtime environment

### Authentication & Security
- **@nestjs/jwt** (^11.0.2): JWT token generation và validation
- **passport** (^0.7.0) + **passport-jwt** (^4.0.1): Authentication strategy
- **bcrypt** (^6.0.0): Password hashing
- **cookie-parser** (^1.4.7): HttpOnly cookie handling

### Database & Cache
- **TypeORM**: ORM cho MySQL
- **MySQL**: Relational database
- **Redis**: Cache và refresh token storage

### Validation & Transformation
- **class-validator** (^0.14.3): DTO validation
- **class-transformer** (^0.5.1): Object transformation

### Configuration
- **@nestjs/config** (^4.0.2): Environment configuration
- **dotenv** (^17.2.3): Environment variables

### Documentation
- **@nestjs/swagger**: API documentation với OpenAPI/Swagger

### Development Tools
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Jest**: Testing framework

## 📁 Cấu trúc dự án

```
auth-be/
├── src/
│   ├── modules/              # Feature modules
│   │   ├── auth/             # Authentication module
│   │   │   ├── application/  # Application layer
│   │   │   │   └── auth/
│   │   │   │       ├── auth.service.ts
│   │   │   │       └── auth.service.spec.ts
│   │   │   ├── controllers/  # Presentation layer
│   │   │   │   └── auth/
│   │   │   │       ├── auth.controller.ts
│   │   │   │       └── auth.controller.spec.ts
│   │   │   └── auth.module.ts
│   │   └── user/             # User module
│   │       ├── application/
│   │       ├── controllers/
│   │       └── user.module.ts
│   ├── app.module.ts         # Root module
│   ├── app.controller.ts     # Root controller
│   ├── app.service.ts        # Root service
│   └── main.ts               # Application bootstrap
├── test/                     # E2E tests
├── package.json
├── tsconfig.json
├── docker-compose.yml        # Docker services
└── README.md
```

## ⚙️ Cách hoạt động

### Authentication Flow

1. **Register**: User đăng ký → Password được hash bằng bcrypt → Lưu vào MySQL
2. **Login**: 
   - Validate credentials
   - Tạo Access Token (JWT) → Lưu vào **HttpOnly Cookie**
   - Tạo Refresh Token → Lưu vào **Redis** với TTL
   - Return user info (không có token trong body)
3. **Refresh Token**:
   - Validate refresh token từ cookie
   - Kiểm tra token trong Redis
   - Tạo access token mới → HttpOnly Cookie
   - Optionally rotate refresh token
4. **Logout**:
   - Xóa refresh token khỏi Redis
   - Clear cookies

### Security Features

- **HttpOnly Cookies**: Access token không thể truy cập từ JavaScript (XSS protection)
- **Secure Cookies**: Chỉ gửi qua HTTPS (production)
- **Refresh Token Rotation**: Tăng cường bảo mật
- **Password Hashing**: Bcrypt với salt rounds
- **CORS**: Chỉ cho phép origin được cấu hình

### Request Flow

```
HTTP Request
    ↓
Controller (Validation, DTO mapping)
    ↓
Application Service (Business logic)
    ↓
Repository / Database / Redis
    ↓
Response (DTO, Cookie)
```

## 🚀 Cài đặt và chạy dự án

### Prerequisites

- Node.js >= 18.x
- pnpm >= 8.x (hoặc npm/yarn)
- Docker & Docker Compose (cho MySQL và Redis)

### Bước 1: Clone và cài đặt dependencies

```bash
cd auth-be
pnpm install
```

### Bước 2: Cấu hình environment variables

Tạo file `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Chỉnh sửa các giá trị trong `.env` theo môi trường của bạn.

### Bước 3: Khởi động Docker services

```bash
docker-compose up -d
```

Lệnh này sẽ khởi động:
- MySQL (port 3306)
- Redis (port 6379)

### Bước 4: Chạy migrations (nếu có)

```bash
pnpm run migration:run
```

### Bước 5: Chạy ứng dụng

```bash
# Development mode (với hot reload)
pnpm run start:dev

# Production mode
pnpm run build
pnpm run start:prod
```

Ứng dụng sẽ chạy tại: `http://localhost:3000`

### Bước 6: Truy cập Swagger Documentation

Mở trình duyệt và truy cập: `http://localhost:3000/api`

## 📚 API Documentation

### Authentication Endpoints

#### POST `/auth/register`
Đăng ký user mới.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name"
}
```

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "name": "User Name",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### POST `/auth/login`
Đăng nhập và nhận access token (trong HttpOnly cookie).

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "User Name"
  }
}
```

**Cookies:**
- `accessToken`: HttpOnly, Secure (production)
- `refreshToken`: HttpOnly, Secure (production)

#### POST `/auth/refresh`
Làm mới access token.

**Cookies Required:**
- `refreshToken`: Refresh token từ login

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "User Name"
  }
}
```

**Cookies:**
- `accessToken`: Access token mới

#### POST `/auth/logout`
Đăng xuất và xóa tokens.

**Headers:**
- `Authorization: Bearer <accessToken>` hoặc cookie

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

### Protected Endpoints

Các endpoint được bảo vệ yêu cầu:
- Access token trong HttpOnly cookie, hoặc
- `Authorization: Bearer <token>` header

## 🔐 Environment Variables

Tạo file `.env` với các biến sau:

```env
# Application
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=password
DB_DATABASE=auth_db

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_ACCESS_SECRET=your-access-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:5173

# Cookie
COOKIE_SECURE=false  # true in production (HTTPS only)
COOKIE_SAME_SITE=lax
```

## 🧪 Testing

```bash
# Unit tests
pnpm run test

# E2E tests
pnpm run test:e2e

# Test coverage
pnpm run test:cov
```

## 📝 Scripts

```bash
# Development
pnpm run start:dev      # Start với watch mode
pnpm run start:debug    # Start với debug mode

# Production
pnpm run build          # Build project
pnpm run start:prod     # Start production server

# Code quality
pnpm run lint           # Lint code
pnpm run format         # Format code với Prettier

# Testing
pnpm run test           # Run unit tests
pnpm run test:watch     # Run tests với watch mode
pnpm run test:cov       # Run tests với coverage
pnpm run test:e2e       # Run E2E tests
```

## 🐳 Docker

### Docker Compose Services

- **MySQL**: Database server
- **Redis**: Cache và token storage

### Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Restart services
docker-compose restart
```

## 📖 Tài liệu tham khảo

- [NestJS Documentation](https://docs.nestjs.com)
- [TypeORM Documentation](https://typeorm.io)
- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

## 📄 License

UNLICENSED
