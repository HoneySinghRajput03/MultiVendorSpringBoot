![Project Database Schema](./database-schema.png)

# Scalable Multi-Vendor E-Commerce Backend

A scalable backend application built using **Spring Boot, Hibernate (JPA), and MySQL** that provides a complete data access layer for a multi-vendor e-commerce platform.

The project demonstrates clean architecture, optimized database design, RESTful APIs, DTO pattern, and efficient entity relationships.

---

#  Features

- User Management
- Customer Profile Management
- Product Management
- Category Management
- Shopping Cart Management
- Order & Order Item Management
- Pagination Support
- Soft Delete Implementation
- Database Indexing
- Custom Exception Handling
- Layered Architecture
- RESTful APIs
- Hibernate Entity Relationships
- DTO Pattern

---

#  Tech Stack

## Backend
- Java 17
- Spring Boot
- Spring Data JPA
- Hibernate ORM
- Maven
- Lombok

## Database
- MySQL

## API Testing
- Postman
- Swagger UI

## Deployment
- Render

---

#  Project Structure

```
src/main/java/com/ecommerce/multivendor

├── controller
├── service
├── repository
├── entity
├── dto
├── exception
└── resources
```
---

#  Entity Relationship

### User ↔ CustomerProfile
**One-to-One Mapping**

### Category ↔ Product
**One-to-Many Mapping**

### Product ↔ Cart
**Many-to-Many Mapping**

### Order ↔ OrderItem
**One-to-Many Mapping**

### Product ↔ OrderItem
**Many-to-One Mapping**

---

#  Hibernate Features Used

- OneToOne Mapping
- OneToMany Mapping
- ManyToOne Mapping
- ManyToMany Mapping
- Lazy Fetching
- Cascade Operations
- Orphan Removal

---

#  Performance Optimizations

### Pagination

Implemented using Spring Data JPA:

- Pageable
- PageRequest
- Page<T>

### Soft Delete

Implemented using:
isDeleted = true

Records are not permanently deleted from database.

### Database Indexing

Used indexing for faster query execution.

---


#  REST APIs

## User APIs

```http
POST    /users
GET     /users
GET     /users/{id}
PUT     /users/{id}
DELETE  /users/{id}
```

---

## Customer Profile APIs

```http
POST    /profiles
GET     /profiles
GET     /profiles/{id}
PUT     /profiles/{id}
DELETE  /profiles/{id}
```

---

## Category APIs

```http
POST    /categories
GET     /categories
GET     /categories/{id}
PUT     /categories/{id}
DELETE  /categories/{id}
```

---

## Product APIs

```http
POST    /products
GET     /products
GET     /products/{id}
PUT     /products/{id}
DELETE  /products/{id}
```

---

## Cart APIs

```http
POST    /cart
GET     /cart
DELETE  /cart/{id}
```

---

## Order APIs

```http
POST    /orders
GET     /orders
GET     /orders/{id}
PUT     /orders/{id}
DELETE  /orders/{id}
```

---

## Order Item APIs

```http
POST    /order-items
GET     /order-items
GET     /order-items/{id}
PUT     /order-items/{id}
DELETE  /order-items/{id}
```
---

#  API Testing

All APIs are tested successfully using:

- Postman
- Swagger UI


---

#  Future Enhancements

- JWT Authentication
- Spring Security
- Role Based Authorization
- Product Image Upload
- Payment Gateway Integration
- Order Tracking
- Email Notifications
- Frontend Integration

---

#  Author

**Honeyraj Singh Thakur**

Java Full Stack Developer

